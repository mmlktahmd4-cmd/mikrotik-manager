"""
MikroTik SSH Manager
Handles all SSH connections and MikroTik command execution
"""

import paramiko
import time
import re
from typing import List, Dict, Optional

class MikroTikSSHManager:
    """Manages SSH connections to MikroTik routers"""
    
    def __init__(self, host: str, port: int = 22, username: str = 'admin', password: str = ''):
        self.host = host
        self.port = port
        self.username = username
        self.password = password
        self.client = None
        self.shell = None
        
    def connect(self) -> bool:
        """Establish SSH connection"""
        try:
            self.client = paramiko.SSHClient()
            self.client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
            self.client.connect(
                hostname=self.host,
                port=self.port,
                username=self.username,
                password=self.password,
                timeout=10,
                look_for_keys=False,
                allow_agent=False
            )
            self.shell = self.client.invoke_shell()
            time.sleep(1)  # Wait for shell to initialize
            # Clear initial output
            self.shell.recv(4096)
            return True
        except Exception as e:
            raise Exception(f"SSH connection failed: {str(e)}")
    
    def execute_command(self, command: str) -> str:
        """Execute a MikroTik command and return output"""
        if not self.client or not self.client.get_transport() or not self.client.get_transport().is_active():
            self.connect()
        
        try:
            # Send command
            self.shell.send(command + '\n')
            time.sleep(0.5)
            
            # Receive output
            output = ''
            timeout = 5
            start_time = time.time()
            
            while time.time() - start_time < timeout:
                if self.shell.recv_ready():
                    chunk = self.shell.recv(4096).decode('utf-8', errors='ignore')
                    output += chunk
                    if '>' in chunk or '#' in chunk:  # Command prompt detected
                        break
                time.sleep(0.1)
            
            # Clean output - remove command echo and prompt
            lines = output.split('\n')
            cleaned_lines = []
            skip_next = False
            for i, line in enumerate(lines):
                if skip_next:
                    skip_next = False
                    continue
                if command.strip() in line and i == 0:
                    continue
                if line.strip().endswith('>') or line.strip().endswith('#'):
                    continue
                cleaned_lines.append(line)
            
            return '\n'.join(cleaned_lines).strip()
        except Exception as e:
            raise Exception(f"Command execution failed: {str(e)}")
    
    def get_system_status(self) -> Dict:
        """Get router system status (CPU, RAM, Uptime, Interfaces) - Real data from SSH"""
        try:
            # Always connect fresh to get real-time data
            if self.client:
                try:
                    self.close()
                except:
                    pass
            
            # Connect via SSH
            self.connect()
            
            # Get system resource - REAL command from MikroTik
            resource_output = self.execute_command('/system resource print')
            
            if not resource_output or 'error' in resource_output.lower():
                raise Exception("Failed to get system resource from router")
            
            # Parse CPU - REAL data from router
            cpu_match = re.search(r'cpu-load:\s*(\d+)%', resource_output)
            cpu = int(cpu_match.group(1)) if cpu_match else 0
            
            # Parse RAM - REAL data from router
            free_memory_match = re.search(r'free-memory:\s*(\d+)', resource_output)
            total_memory_match = re.search(r'total-memory:\s*(\d+)', resource_output)
            free_memory = int(free_memory_match.group(1)) if free_memory_match else 0
            total_memory = int(total_memory_match.group(1)) if total_memory_match else 0
            used_memory = total_memory - free_memory
            ram_percent = int((used_memory / total_memory * 100)) if total_memory > 0 else 0
            
            # Parse Uptime - REAL data from router
            uptime_match = re.search(r'uptime:\s*([^\n]+)', resource_output)
            uptime = uptime_match.group(1).strip() if uptime_match else 'Unknown'
            
            # Get interfaces - REAL data from router
            interfaces_output = self.execute_command('/interface print')
            interfaces = []
            if interfaces_output:
                interface_lines = interfaces_output.split('\n')
                for line in interface_lines:
                    if 'name=' in line and 'type=' in line:
                        name_match = re.search(r'name=([^\s]+)', line)
                        type_match = re.search(r'type=([^\s]+)', line)
                        rx_match = re.search(r'rx-byte=(\d+)', line)
                        tx_match = re.search(r'tx-byte=(\d+)', line)
                        status_match = re.search(r'disabled=(\w+)', line)
                        
                        if name_match:
                            interfaces.append({
                                'name': name_match.group(1),
                                'type': type_match.group(1) if type_match else 'unknown',
                                'rx_bytes': int(rx_match.group(1)) if rx_match else 0,
                                'tx_bytes': int(tx_match.group(1)) if tx_match else 0,
                                'status': 'disabled' if status_match and status_match.group(1) == 'true' else 'enabled'
                            })
            
            return {
                'cpu': cpu,
                'ram_percent': ram_percent,
                'ram_used': used_memory,
                'ram_total': total_memory,
                'uptime': uptime,
                'interfaces': interfaces,
                'timestamp': time.time()  # Add timestamp to verify real-time data
            }
        except Exception as e:
            raise Exception(f"Failed to get system status via SSH: {str(e)}")
    
    def get_hotspot_users(self) -> List[Dict]:
        """Get all hotspot users"""
        try:
            if not self.client or not self.client.get_transport() or not self.client.get_transport().is_active():
                self.connect()
            
            output = self.execute_command('/ip/hotspot/user/print')
            users = []
            
            lines = output.split('\n')
            current_user = {}
            for line in lines:
                if line.strip().startswith('.id='):
                    if current_user:
                        users.append(current_user)
                    current_user = {'id': line.strip().split('=')[1]}
                elif 'name=' in line:
                    match = re.search(r'name=([^\s]+)', line)
                    if match:
                        current_user['name'] = match.group(1)
                elif 'password=' in line:
                    match = re.search(r'password=([^\s]+)', line)
                    if match:
                        current_user['password'] = match.group(1)
                elif 'profile=' in line:
                    match = re.search(r'profile=([^\s]+)', line)
                    if match:
                        current_user['profile'] = match.group(1)
                elif 'disabled=' in line:
                    match = re.search(r'disabled=(\w+)', line)
                    if match:
                        current_user['disabled'] = match.group(1) == 'true'
                elif 'limit-uptime=' in line:
                    match = re.search(r'limit-uptime=([^\s]+)', line)
                    if match:
                        current_user['limit_uptime'] = match.group(1)
                elif 'limit-bytes-total=' in line:
                    match = re.search(r'limit-bytes-total=([^\s]+)', line)
                    if match:
                        current_user['limit_bytes'] = match.group(1)
            
            if current_user:
                users.append(current_user)
            
            return users
        except Exception as e:
            raise Exception(f"Failed to get hotspot users: {str(e)}")
    
    def add_hotspot_user(self, username: str, password: str, profile: str = 'default') -> bool:
        """Add hotspot user"""
        try:
            if not self.client or not self.client.get_transport() or not self.client.get_transport().is_active():
                self.connect()
            
            command = f'/ip/hotspot/user/add name={username} password={password} profile={profile}'
            output = self.execute_command(command)
            return 'error' not in output.lower()
        except Exception as e:
            raise Exception(f"Failed to add hotspot user: {str(e)}")
    
    def delete_hotspot_user(self, user_id: str) -> bool:
        """Delete hotspot user"""
        try:
            if not self.client or not self.client.get_transport() or not self.client.get_transport().is_active():
                self.connect()
            
            command = f'/ip/hotspot/user/remove .id={user_id}'
            output = self.execute_command(command)
            return 'error' not in output.lower()
        except Exception as e:
            raise Exception(f"Failed to delete hotspot user: {str(e)}")
    
    def disable_hotspot_user(self, user_id: str) -> bool:
        """Disable hotspot user"""
        try:
            if not self.client or not self.client.get_transport() or not self.client.get_transport().is_active():
                self.connect()
            
            command = f'/ip/hotspot/user/disable .id={user_id}'
            output = self.execute_command(command)
            return 'error' not in output.lower()
        except Exception as e:
            raise Exception(f"Failed to disable hotspot user: {str(e)}")
    
    def enable_hotspot_user(self, user_id: str) -> bool:
        """Enable hotspot user"""
        try:
            if not self.client or not self.client.get_transport() or not self.client.get_transport().is_active():
                self.connect()
            
            command = f'/ip/hotspot/user/enable .id={user_id}'
            output = self.execute_command(command)
            return 'error' not in output.lower()
        except Exception as e:
            raise Exception(f"Failed to enable hotspot user: {str(e)}")
    
    def update_hotspot_user_profile(self, user_id: str, profile: str) -> bool:
        """Update hotspot user profile"""
        try:
            if not self.client or not self.client.get_transport() or not self.client.get_transport().is_active():
                self.connect()
            
            command = f'/ip/hotspot/user/set .id={user_id} profile={profile}'
            output = self.execute_command(command)
            return 'error' not in output.lower()
        except Exception as e:
            raise Exception(f"Failed to update hotspot user profile: {str(e)}")
    
    def get_hotspot_active(self) -> List[Dict]:
        """Get active hotspot users"""
        try:
            if not self.client or not self.client.get_transport() or not self.client.get_transport().is_active():
                self.connect()
            
            output = self.execute_command('/ip/hotspot/active/print')
            active_users = []
            
            lines = output.split('\n')
            current_user = {}
            for line in lines:
                if line.strip().startswith('.id='):
                    if current_user:
                        active_users.append(current_user)
                    current_user = {'id': line.strip().split('=')[1]}
                elif 'user=' in line:
                    match = re.search(r'user=([^\s]+)', line)
                    if match:
                        current_user['user'] = match.group(1)
                elif 'address=' in line:
                    match = re.search(r'address=([^\s]+)', line)
                    if match:
                        current_user['address'] = match.group(1)
                elif 'uptime=' in line:
                    match = re.search(r'uptime=([^\s]+)', line)
                    if match:
                        current_user['uptime'] = match.group(1)
                elif 'bytes-in=' in line:
                    match = re.search(r'bytes-in=(\d+)', line)
                    if match:
                        current_user['bytes_in'] = int(match.group(1))
                elif 'bytes-out=' in line:
                    match = re.search(r'bytes-out=(\d+)', line)
                    if match:
                        current_user['bytes_out'] = int(match.group(1))
            
            if current_user:
                active_users.append(current_user)
            
            return active_users
        except Exception as e:
            raise Exception(f"Failed to get active hotspot users: {str(e)}")
    
    def get_pppoe_accounts(self) -> List[Dict]:
        """Get all PPPoE accounts"""
        try:
            if not self.client or not self.client.get_transport() or not self.client.get_transport().is_active():
                self.connect()
            
            output = self.execute_command('/ppp/secret/print')
            accounts = []
            
            lines = output.split('\n')
            current_account = {}
            for line in lines:
                if line.strip().startswith('.id='):
                    if current_account:
                        accounts.append(current_account)
                    current_account = {'id': line.strip().split('=')[1]}
                elif 'name=' in line:
                    match = re.search(r'name=([^\s]+)', line)
                    if match:
                        current_account['name'] = match.group(1)
                elif 'profile=' in line:
                    match = re.search(r'profile=([^\s]+)', line)
                    if match:
                        current_account['profile'] = match.group(1)
                elif 'service=' in line:
                    match = re.search(r'service=([^\s]+)', line)
                    if match:
                        current_account['service'] = match.group(1)
                elif 'disabled=' in line:
                    match = re.search(r'disabled=(\w+)', line)
                    if match:
                        current_account['disabled'] = match.group(1) == 'true'
                elif 'remote-address=' in line:
                    match = re.search(r'remote-address=([^\s]+)', line)
                    if match:
                        current_account['remote_address'] = match.group(1)
            
            if current_account:
                accounts.append(current_account)
            
            return accounts
        except Exception as e:
            raise Exception(f"Failed to get PPPoE accounts: {str(e)}")
    
    def add_pppoe_account(self, username: str, password: str, profile: str = 'default', service: str = 'pppoe') -> bool:
        """Add PPPoE account"""
        try:
            if not self.client or not self.client.get_transport() or not self.client.get_transport().is_active():
                self.connect()
            
            command = f'/ppp/secret/add name={username} password={password} profile={profile} service={service}'
            output = self.execute_command(command)
            return 'error' not in output.lower()
        except Exception as e:
            raise Exception(f"Failed to add PPPoE account: {str(e)}")
    
    def delete_pppoe_account(self, account_id: str) -> bool:
        """Delete PPPoE account"""
        try:
            if not self.client or not self.client.get_transport() or not self.client.get_transport().is_active():
                self.connect()
            
            command = f'/ppp/secret/remove .id={account_id}'
            output = self.execute_command(command)
            return 'error' not in output.lower()
        except Exception as e:
            raise Exception(f"Failed to delete PPPoE account: {str(e)}")
    
    def disable_pppoe_account(self, account_id: str) -> bool:
        """Disable PPPoE account"""
        try:
            if not self.client or not self.client.get_transport() or not self.client.get_transport().is_active():
                self.connect()
            
            command = f'/ppp/secret/disable .id={account_id}'
            output = self.execute_command(command)
            return 'error' not in output.lower()
        except Exception as e:
            raise Exception(f"Failed to disable PPPoE account: {str(e)}")
    
    def enable_pppoe_account(self, account_id: str) -> bool:
        """Enable PPPoE account"""
        try:
            if not self.client or not self.client.get_transport() or not self.client.get_transport().is_active():
                self.connect()
            
            command = f'/ppp/secret/enable .id={account_id}'
            output = self.execute_command(command)
            return 'error' not in output.lower()
        except Exception as e:
            raise Exception(f"Failed to enable PPPoE account: {str(e)}")
    
    def get_pppoe_active(self) -> List[Dict]:
        """Get active PPPoE connections"""
        try:
            if not self.client or not self.client.get_transport() or not self.client.get_transport().is_active():
                self.connect()
            
            output = self.execute_command('/ppp/active/print')
            active_connections = []
            
            lines = output.split('\n')
            current_conn = {}
            for line in lines:
                if line.strip().startswith('.id='):
                    if current_conn:
                        active_connections.append(current_conn)
                    current_conn = {'id': line.strip().split('=')[1]}
                elif 'name=' in line:
                    match = re.search(r'name=([^\s]+)', line)
                    if match:
                        current_conn['name'] = match.group(1)
                elif 'address=' in line:
                    match = re.search(r'address=([^\s]+)', line)
                    if match:
                        current_conn['address'] = match.group(1)
                elif 'uptime=' in line:
                    match = re.search(r'uptime=([^\s]+)', line)
                    if match:
                        current_conn['uptime'] = match.group(1)
                elif 'bytes-in=' in line:
                    match = re.search(r'bytes-in=(\d+)', line)
                    if match:
                        current_conn['bytes_in'] = int(match.group(1))
                elif 'bytes-out=' in line:
                    match = re.search(r'bytes-out=(\d+)', line)
                    if match:
                        current_conn['bytes_out'] = int(match.group(1))
            
            if current_conn:
                active_connections.append(current_conn)
            
            return active_connections
        except Exception as e:
            raise Exception(f"Failed to get active PPPoE connections: {str(e)}")
    
    def get_profiles(self) -> List[Dict]:
        """Get all profiles"""
        try:
            if not self.client or not self.client.get_transport() or not self.client.get_transport().is_active():
                self.connect()
            
            output = self.execute_command('/ppp/profile/print')
            profiles = []
            
            lines = output.split('\n')
            current_profile = {}
            for line in lines:
                if line.strip().startswith('.id='):
                    if current_profile:
                        profiles.append(current_profile)
                    current_profile = {'id': line.strip().split('=')[1]}
                elif 'name=' in line:
                    match = re.search(r'name=([^\s]+)', line)
                    if match:
                        current_profile['name'] = match.group(1)
                elif 'rate-limit=' in line:
                    match = re.search(r'rate-limit=([^\s]+)', line)
                    if match:
                        current_profile['rate_limit'] = match.group(1)
                elif 'local-address=' in line:
                    match = re.search(r'local-address=([^\s]+)', line)
                    if match:
                        current_profile['local_address'] = match.group(1)
                elif 'remote-address=' in line:
                    match = re.search(r'remote-address=([^\s]+)', line)
                    if match:
                        current_profile['remote_address'] = match.group(1)
            
            if current_profile:
                profiles.append(current_profile)
            
            return profiles
        except Exception as e:
            raise Exception(f"Failed to get profiles: {str(e)}")
    
    def add_profile(self, name: str, rate_limit: str = '', local_address: str = '', remote_address: str = '') -> bool:
        """Add new profile"""
        try:
            if not self.client or not self.client.get_transport() or not self.client.get_transport().is_active():
                self.connect()
            
            params = [f'name={name}']
            if rate_limit:
                params.append(f'rate-limit={rate_limit}')
            if local_address:
                params.append(f'local-address={local_address}')
            if remote_address:
                params.append(f'remote-address={remote_address}')
            
            command = f'/ppp/profile/add {" ".join(params)}'
            output = self.execute_command(command)
            return 'error' not in output.lower()
        except Exception as e:
            raise Exception(f"Failed to add profile: {str(e)}")
    
    def update_profile(self, profile_id: str, rate_limit: str = '', local_address: str = '', remote_address: str = '') -> bool:
        """Update profile"""
        try:
            if not self.client or not self.client.get_transport() or not self.client.get_transport().is_active():
                self.connect()
            
            params = []
            if rate_limit:
                params.append(f'rate-limit={rate_limit}')
            if local_address:
                params.append(f'local-address={local_address}')
            if remote_address:
                params.append(f'remote-address={remote_address}')
            
            if not params:
                return False
            
            command = f'/ppp/profile/set .id={profile_id} {" ".join(params)}'
            output = self.execute_command(command)
            return 'error' not in output.lower()
        except Exception as e:
            raise Exception(f"Failed to update profile: {str(e)}")
    
    def delete_profile(self, profile_id: str) -> bool:
        """Delete profile"""
        try:
            if not self.client or not self.client.get_transport() or not self.client.get_transport().is_active():
                self.connect()
            
            command = f'/ppp/profile/remove .id={profile_id}'
            output = self.execute_command(command)
            return 'error' not in output.lower()
        except Exception as e:
            raise Exception(f"Failed to delete profile: {str(e)}")
    
    def get_simple_queues(self) -> List[Dict]:
        """Get simple queues"""
        try:
            if not self.client or not self.client.get_transport() or not self.client.get_transport().is_active():
                self.connect()
            
            output = self.execute_command('/queue/simple/print')
            queues = []
            
            lines = output.split('\n')
            current_queue = {}
            for line in lines:
                if line.strip().startswith('.id='):
                    if current_queue:
                        queues.append(current_queue)
                    current_queue = {'id': line.strip().split('=')[1]}
                elif 'name=' in line:
                    match = re.search(r'name=([^\s]+)', line)
                    if match:
                        current_queue['name'] = match.group(1)
                elif 'target=' in line:
                    match = re.search(r'target=([^\s]+)', line)
                    if match:
                        current_queue['target'] = match.group(1)
                elif 'max-limit=' in line:
                    match = re.search(r'max-limit=([^\s]+)', line)
                    if match:
                        current_queue['max_limit'] = match.group(1)
                elif 'disabled=' in line:
                    match = re.search(r'disabled=(\w+)', line)
                    if match:
                        current_queue['disabled'] = match.group(1) == 'true'
            
            if current_queue:
                queues.append(current_queue)
            
            return queues
        except Exception as e:
            raise Exception(f"Failed to get simple queues: {str(e)}")
    
    def get_queue_tree(self) -> List[Dict]:
        """Get queue tree"""
        try:
            if not self.client or not self.client.get_transport() or not self.client.get_transport().is_active():
                self.connect()
            
            output = self.execute_command('/queue/tree/print')
            queues = []
            
            lines = output.split('\n')
            current_queue = {}
            for line in lines:
                if line.strip().startswith('.id='):
                    if current_queue:
                        queues.append(current_queue)
                    current_queue = {'id': line.strip().split('=')[1]}
                elif 'name=' in line:
                    match = re.search(r'name=([^\s]+)', line)
                    if match:
                        current_queue['name'] = match.group(1)
                elif 'parent=' in line:
                    match = re.search(r'parent=([^\s]+)', line)
                    if match:
                        current_queue['parent'] = match.group(1)
                elif 'packet-mark=' in line:
                    match = re.search(r'packet-mark=([^\s]+)', line)
                    if match:
                        current_queue['packet_mark'] = match.group(1)
                elif 'limit-at=' in line:
                    match = re.search(r'limit-at=([^\s]+)', line)
                    if match:
                        current_queue['limit_at'] = match.group(1)
                elif 'max-limit=' in line:
                    match = re.search(r'max-limit=([^\s]+)', line)
                    if match:
                        current_queue['max_limit'] = match.group(1)
            
            if current_queue:
                queues.append(current_queue)
            
            return queues
        except Exception as e:
            raise Exception(f"Failed to get queue tree: {str(e)}")
    
    def get_traffic(self) -> Dict:
        """Get real-time traffic statistics"""
        try:
            if not self.client or not self.client.get_transport() or not self.client.get_transport().is_active():
                self.connect()
            
            # Get interface statistics
            output = self.execute_command('/interface/print stats')
            
            total_rx = 0
            total_tx = 0
            interfaces = []
            
            lines = output.split('\n')
            current_interface = {}
            for line in lines:
                if 'name=' in line:
                    match = re.search(r'name=([^\s]+)', line)
                    if match:
                        if current_interface:
                            interfaces.append(current_interface)
                        current_interface = {'name': match.group(1)}
                elif 'rx-byte=' in line:
                    match = re.search(r'rx-byte=(\d+)', line)
                    if match:
                        rx = int(match.group(1))
                        current_interface['rx'] = rx
                        total_rx += rx
                elif 'tx-byte=' in line:
                    match = re.search(r'tx-byte=(\d+)', line)
                    if match:
                        tx = int(match.group(1))
                        current_interface['tx'] = tx
                        total_tx += tx
            
            if current_interface:
                interfaces.append(current_interface)
            
            return {
                'total_rx': total_rx,
                'total_tx': total_tx,
                'interfaces': interfaces
            }
        except Exception as e:
            raise Exception(f"Failed to get traffic: {str(e)}")
    
    def close(self):
        """Close SSH connection"""
        try:
            if self.shell:
                self.shell.close()
            if self.client:
                self.client.close()
        except:
            pass


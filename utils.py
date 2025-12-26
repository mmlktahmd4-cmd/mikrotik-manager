"""
Utility functions for MikroTik Manager
"""

import sqlite3
from datetime import datetime
from typing import Optional
import logging

logger = logging.getLogger(__name__)

def validate_mikrotik_command(command: str) -> bool:
    """
    Validate MikroTik command to prevent dangerous operations
    Blocks: format, reset, erase, and other destructive commands
    """
    dangerous_commands = [
        '/system/reset-configuration',
        '/system/reset',
        '/system/format',
        '/system/erase',
        '/system/backup/restore',
        '/system/package/uninstall',
        '/file/remove',
        '/system/reboot',
        '/system/shutdown',
        '/system/identity/set',
        '/system/clock/set',
        '/ip/dns/set',
        '/ip/dhcp-server/lease/remove',
        '/ip/dhcp-server/lease/delete',
        '/ip/route/remove',
        '/ip/route/delete',
        '/ip/firewall/filter/remove',
        '/ip/firewall/nat/remove',
        '/ip/firewall/mangle/remove',
        '/ip/address/remove',
        '/ip/address/delete',
        '/interface/remove',
        '/interface/delete',
    ]
    
    command_lower = command.lower().strip()
    
    # Check for dangerous commands
    for dangerous in dangerous_commands:
        if dangerous in command_lower:
            logger.warning(f"Blocked dangerous command: {command}")
            return False
    
    # Additional checks for format, reset, erase keywords
    dangerous_keywords = ['format', 'reset', 'erase', 'restore', 'uninstall']
    for keyword in dangerous_keywords:
        if f'/{keyword}' in command_lower or f' {keyword}' in command_lower:
            logger.warning(f"Blocked command with dangerous keyword '{keyword}': {command}")
            return False
    
    return True

def log_operation(router_id: Optional[int], router_name: Optional[str], 
                  admin_username: str, operation_type: str, 
                  operation_details: str, command_executed: str, 
                  status: str):
    """
    Log operation to database
    """
    try:
        conn = sqlite3.connect('mikrotik_manager.db')
        c = conn.cursor()
        c.execute('''INSERT INTO operation_logs 
                    (router_id, router_name, admin_username, operation_type, 
                     operation_details, command_executed, result, status)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)''',
                 (router_id, router_name, admin_username, operation_type,
                  operation_details, command_executed, '', status))
        conn.commit()
        conn.close()
    except Exception as e:
        logger.error(f"Failed to log operation: {str(e)}")

def format_bytes(bytes_value: int) -> str:
    """Format bytes to human readable format"""
    for unit in ['B', 'KB', 'MB', 'GB', 'TB']:
        if bytes_value < 1024.0:
            return f"{bytes_value:.2f} {unit}"
        bytes_value /= 1024.0
    return f"{bytes_value:.2f} PB"

def format_uptime(uptime_str: str) -> str:
    """Format MikroTik uptime string"""
    return uptime_str


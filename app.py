"""
MikroTik Manager - Simple Version
Backend Flask Application for MikroTik Router Management via SSH
"""

from flask import Flask, request, jsonify, render_template
import sqlite3
import os
from ssh_manager import MikroTikSSHManager

app = Flask(__name__)

# Database initialization
def init_db():
    conn = sqlite3.connect('mikrotik.db')
    c = conn.cursor()
    c.execute('''CREATE TABLE IF NOT EXISTS routers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        ip_address TEXT NOT NULL,
        port INTEGER DEFAULT 22,
        username TEXT NOT NULL,
        password_encrypted TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )''')
    conn.commit()
    conn.close()

# Initialize database
if not os.path.exists('mikrotik.db'):
    init_db()

@app.route('/')
def index():
    """Main page - Add router form"""
    return render_template('index.html')

@app.route('/api/routers', methods=['GET'])
def get_routers():
    """Get all routers"""
    conn = sqlite3.connect('mikrotik.db')
    c = conn.cursor()
    routers = c.execute('SELECT id, name, ip_address, port, username FROM routers').fetchall()
    conn.close()
    
    result = []
    for router in routers:
        result.append({
            'id': router[0],
            'name': router[1],
            'ip_address': router[2],
            'port': router[3],
            'username': router[4]
        })
    return jsonify(result)

@app.route('/api/routers', methods=['POST'])
def add_router():
    """Add new router"""
    data = request.get_json()
    
    name = data.get('name')
    ip_address = data.get('ip_address')
    port = int(data.get('port', 22))
    username = data.get('username')
    password = data.get('password')
    
    if not all([name, ip_address, username, password]):
        return jsonify({'error': 'جميع الحقول مطلوبة'}), 400
    
    # Test connection first
    try:
        ssh_manager = MikroTikSSHManager(ip_address, port, username, password)
        ssh_manager.connect()
        ssh_manager.close()
    except Exception as e:
        return jsonify({'error': f'فشل الاتصال: {str(e)}'}), 400
    
    # Save to database
    conn = sqlite3.connect('mikrotik.db')
    c = conn.cursor()
    c.execute('INSERT INTO routers (name, ip_address, port, username, password_encrypted) VALUES (?, ?, ?, ?, ?)',
              (name, ip_address, port, username, password))
    conn.commit()
    router_id = c.lastrowid
    conn.close()
    
    return jsonify({'success': True, 'id': router_id})

@app.route('/api/routers/<int:router_id>', methods=['DELETE'])
def delete_router(router_id):
    """Delete router"""
    conn = sqlite3.connect('mikrotik.db')
    c = conn.cursor()
    c.execute('DELETE FROM routers WHERE id = ?', (router_id,))
    conn.commit()
    conn.close()
    return jsonify({'success': True})

@app.route('/api/routers/<int:router_id>/status', methods=['GET'])
def get_router_status(router_id):
    """Get router status"""
    conn = sqlite3.connect('mikrotik.db')
    c = conn.cursor()
    router = c.execute('SELECT ip_address, port, username, password_encrypted FROM routers WHERE id = ?', 
                      (router_id,)).fetchone()
    conn.close()
    
    if not router:
        return jsonify({'error': 'Router not found'}), 404
    
    try:
        ssh_manager = MikroTikSSHManager(router[0], router[1], router[2], router[3])
        ssh_manager.connect()
        status = ssh_manager.get_system_status()
        ssh_manager.close()
        return jsonify(status)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/network-info', methods=['GET'])
def get_network_info():
    """Get network information"""
    import socket
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(('8.8.8.8', 80))
        local_ip = s.getsockname()[0]
    except:
        local_ip = None
    finally:
        s.close()
    return jsonify({'local_ip': local_ip})

if __name__ == '__main__':
    import socket
    import sys
    
    # Fix encoding for Windows
    if sys.platform == 'win32':
        import codecs
        sys.stdout = codecs.getwriter('utf-8')(sys.stdout.buffer, 'strict')
        sys.stderr = codecs.getwriter('utf-8')(sys.stderr.buffer, 'strict')
    
    # Get local IP address
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(('8.8.8.8', 80))
        local_ip = s.getsockname()[0]
    except:
        local_ip = 'localhost'
    finally:
        s.close()
    
    print('=' * 60)
    print('MikroTik Manager Started!')
    print('=' * 60)
    print(f'Local:   http://localhost:5000')
    print(f'Network: http://{local_ip}:5000')
    print('=' * 60)
    print('يمكنك الوصول من اي جهاز على نفس الشبكة باستخدام العنوان اعلاه')
    print('=' * 60)
    
    # Production mode - change debug=False for production
    import os
    debug_mode = os.environ.get('FLASK_DEBUG', 'False').lower() == 'true'
    
    if debug_mode:
        # Development mode
        app.run(debug=True, host='0.0.0.0', port=5000)
    else:
        # Production mode - only listen on localhost (Nginx will proxy)
        app.run(debug=False, host='127.0.0.1', port=5000)

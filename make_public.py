import subprocess
import os
import sys
import time
import signal

# Configuration
KEY_NAME = "temp_public_key"
KEY_PATH = os.path.abspath(KEY_NAME)

def cleanup(signum, frame):
    """Clean up key files on exit"""
    print("\nStopping tunnel and cleaning up...")
    if os.path.exists(KEY_PATH):
        try:
            os.remove(KEY_PATH)
            os.remove(f"{KEY_PATH}.pub")
        except:
            pass
    sys.exit(0)

# Register cleanup handler
signal.signal(signal.SIGINT, cleanup)

def ensure_ssh_key():
    """Generates a temporary SSH key to avoid passphrase prompts."""
    if os.path.exists(KEY_PATH):
        try:
            os.remove(KEY_PATH)
            os.remove(f"{KEY_PATH}.pub")
        except:
            pass
            
    print(f"Generating temporary key to bypass password prompts...")
    try:
        # Generate ed25519 key with empty passphrase
        subprocess.run(
            ["ssh-keygen", "-t", "ed25519", "-f", KEY_PATH, "-N", "", "-q"],
            check=True
        )
    except Exception as e:
        print(f"Error generating key: {e}")
        sys.exit(1)

def run_tunnel():
    print("-" * 60)
    print("Initializing Public Tunnel...")
    print("Using service: serveo.net")
    print("-" * 60)

    # SSH Command Explanation:
    # -i KEY_PATH: Use the key we just created (no password needed)
    # -R 80:127.0.0.1:8000: Forward public port 80 to our local 127.0.0.1 port 8000
    # -o StrictHostKeyChecking=no: Don't ask to verify the server
    # serveo.net: The request
    cmd = [
        "ssh", 
        "-i", KEY_PATH,
        "-R", "80:127.0.0.1:8000",
        "-o", "StrictHostKeyChecking=no",
        "-o", "UserKnownHostsFile=/dev/null",  # Don't save host key
        "serveo.net"
    ]

    try:
        process = subprocess.Popen(
            cmd,
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT, # Merge stderr into stdout
            text=True,
            bufsize=1
        )
        
        print("Waiting for URL... (Press Ctrl+C to stop)")
        
        while True:
            line = process.stdout.readline()
            if not line and process.poll() is not None:
                break
            if line:
                print(line.strip())
                
    except FileNotFoundError:
        print("Error: 'ssh' command not found. Please install OpenSSH.")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    ensure_ssh_key()
    run_tunnel()

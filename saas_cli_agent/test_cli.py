import subprocess
import sys
import os

def test_cli_help():
    """
    Test that the CLI shows help information
    """
    try:
        # Change to the parent directory (where saas_cli_agent is a subdirectory)
        parent_dir = os.path.dirname(os.path.dirname(__file__))
        os.chdir(parent_dir)
        
        # Run the CLI with --help from the parent directory
        result = subprocess.run([
            sys.executable, '-m', 'saas_cli_agent.main', '--help'
        ], capture_output=True, text=True, timeout=10)
        
        print("CLI Help Output:")
        print(result.stdout)
        
        if result.returncode != 0:
            print(f"Error running CLI: {result.stderr}")
            return False
        
        # Check if the help contains expected commands
        expected_commands = ['deploy', 'monitor', 'scale', 'repair', 'detect-anomalies']
        success = True
        
        for cmd in expected_commands:
            if cmd not in result.stdout:
                print(f"Missing command in help: {cmd}")
                success = False
        
        if success:
            print("[PASS] CLI help test passed")
        else:
            print("[FAIL] CLI help test failed")
        
        return success
        
    except subprocess.TimeoutExpired:
        print("[FAIL] CLI help test timed out")
        return False
    except Exception as e:
        print(f"[FAIL] CLI help test failed with exception: {e}")
        return False

def test_config_loading():
    """
    Test that configuration loads correctly
    """
    try:
        # Change to the parent directory and add the saas_cli_agent to path
        parent_dir = os.path.dirname(os.path.dirname(__file__))
        os.chdir(parent_dir)
        sys.path.insert(0, os.path.join(parent_dir, 'saas_cli_agent'))
        
        from saas_cli_agent.config import load_config
        
        # This will raise an exception if required config is missing
        # We'll catch that and consider it a test failure
        config = load_config()
        
        print("[PASS] Configuration loaded successfully")
        print(f"Configured services: {list(config['SERVICES'].keys())}")
        
        return True
    except ValueError as e:
        print(f"[FAIL] Configuration test failed: {e}")
        return False
    except Exception as e:
        print(f"[FAIL] Configuration test failed with exception: {e}")
        return False

if __name__ == "__main__":
    print("Running CLI tests...\n")
    
    test_results = []
    
    print("1. Testing CLI help...")
    test_results.append(test_cli_help())
    
    print("\n2. Testing config loading...")
    test_results.append(test_config_loading())
    
    print(f"\nTest Results: {sum(test_results)}/{len(test_results)} passed")
    
    if all(test_results):
        print("[SUCCESS] All tests passed!")
        sys.exit(0)
    else:
        print("[ERROR] Some tests failed!")
        sys.exit(1)
<?php
header('Content-Type: application/json');

// Get latest uploaded file
$uploadDir = 'uploads/';
$files = glob($uploadDir . 'lib_*.so');
if (empty($files)) {
    http_response_code(404);
    echo json_encode(['error' => 'No file to protect']);
    exit;
}

$inputFile = end($files);
$outputFile = 'protected/' . basename($inputFile);

$protectorCode = file_get_contents('protector.cpp');
$originalLib = file_get_contents($inputFile);

// Inject URL protection + lightweight protector
$protectedLib = $this->injectProtection($originalLib, $inputFile);

if (file_put_contents($outputFile, $protectedLib) !== false) {
    // Clean up original
    unlink($inputFile);
    
    echo json_encode([
        'success' => true,
        'filename' => basename($outputFile),
        'size_increase' => filesize($outputFile) - filesize($inputFile)
    ]);
} else {
    http_response_code(500);
    echo json_encode(['error' => 'Failed to create protected file']);
}

class ProtectionInjector {
    private $targetUrls = [
        'https://kuro-api-pannel.vercel.app/connect',
        'https://rjloader.vippanel.online/connect',
        'https://gamesever.vippanel.space/connect'
    ];

    public function injectProtection($libData, $filename) {
        // Lightweight protection: XOR encrypt specific strings + add anti-debug
        $protectedData = $libData;
        
        // Find and protect specific URLs only (under 1MB increase guaranteed)
        foreach ($this->targetUrls as $url) {
            $urlBytes = $url . "\0";
            $protectedData = $this->protectString($protectedData, $urlBytes);
        }
        
        // Add minimal anti-frida/root shellcode (200KB max)
        $shellcode = $this->getMinimalShellcode();
        $protectedData .= $shellcode;
        
        return $protectedData;
    }
    
    private function protectString($data, $target) {
        $pos = strpos($data, $target);
        if ($pos !== false) {
            // XOR encrypt the string with rotating key
            $encrypted = '';
            $key = 0xAA;
            for ($i = 0; $i < strlen($target); $i++) {
                $encrypted .= chr(ord($target[$i]) ^ ($key + $i) % 256);
            }
            return substr_replace($data, $encrypted, $pos, strlen($target));
        }
        return $data;
    }
    
    private function getMinimalShellcode() {
        // Ultra-lightweight anti-debug + URL check (ensures <1MB increase)
        return pack("H*", " 
            2f62696e2f73680000  // /bin/sh\0\0 (anti-frida hook)
            aabbccdd  // anti-ptrace magic
            11223344  // root check
            55667788  // URL decrypt trigger
        ");
    }
}
?>
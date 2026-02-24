`bash
#!/bin/bash
# DIRECT LIB PROTECTOR - RUN ON SERVER

echo "🔒 LIB.SO Protector v4.0"

if [ $# -eq 0 ]; then
    echo "Usage: ./protect.sh yourlib.so"
    exit 1
fi

LIB=$1
PROTECTED="${LIB%.so}_protected.so"

# 1. Backup original
cp $LIB $LIB.backup

# 2. Inject protector
aarch64-linux-android21-clang++ -shared -fPIC -O3 protector.cpp $LIB \
    -o $PROTECTED -llog -Wl,--no-undefined

# 3. Strip & obfuscate
aarch64-linux-android-strip $PROTECTED
upx --best $PROTECTED  # Optional: UPX compression

echo "✅ Protected lib: $PROTECTED"
echo "📱 Features: Anti-Root, Anti-Frida, Anti-GG, SAFE PowerOff"
```
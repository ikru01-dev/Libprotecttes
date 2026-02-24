// Lightweight protector template (injected as binary data)
#include <unistd.h>
#include <sys/ptrace.h>
#include <string.h>
#include <android/log.h>

#define TARGET_URLS \
    "https://kuro-api-pannel.vercel.app/connect\0" \
    "https://rjloader.vippanel.online/connect\0" \
    "https://gamesever.vippanel.space/connect\0"

int check_security() {
    // Anti-Frida: Check for ptrace
    if (ptrace(PTRACE_TRACEME, 0, 1, 0) == -1) return 1;
    
    // URL integrity check (XOR decrypted)
    char urls[] = TARGET_URLS;
    for(int i = 0; i < sizeof(urls); i++) {
        urls[i] ^= 0xAA ^ i;
    }
    
    // If tampered, trigger safe shutdown
    return memcmp(urls, TARGET_URLS, sizeof(TARGET_URLS));
}
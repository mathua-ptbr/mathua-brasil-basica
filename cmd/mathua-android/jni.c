// JNI entry points bridging Android MainActivity to Go StartMathua/StopMathua.
#include <jni.h>
#include "_cgo_export.h"

JNIEXPORT jint JNICALL
Java_br_org_mathua_ptbr_MainActivity_nativeStartServer(
    JNIEnv *env, jclass cls,
    jstring jDataDir, jstring jWebDir, jstring jUserDir, jstring jSympyURL) {
    const char *dataDir  = (*env)->GetStringUTFChars(env, jDataDir, NULL);
    const char *webDir   = (*env)->GetStringUTFChars(env, jWebDir, NULL);
    const char *userDir  = (*env)->GetStringUTFChars(env, jUserDir, NULL);
    const char *sympyURL = (*env)->GetStringUTFChars(env, jSympyURL, NULL);

    jint port = StartMathua((char*)dataDir, (char*)webDir, (char*)userDir, (char*)sympyURL);

    (*env)->ReleaseStringUTFChars(env, jDataDir, dataDir);
    (*env)->ReleaseStringUTFChars(env, jWebDir, webDir);
    (*env)->ReleaseStringUTFChars(env, jUserDir, userDir);
    (*env)->ReleaseStringUTFChars(env, jSympyURL, sympyURL);
    return port;
}

JNIEXPORT void JNICALL
Java_br_org_mathua_ptbr_MainActivity_nativeStopServer(JNIEnv *env, jclass cls) {
    StopMathua();
}

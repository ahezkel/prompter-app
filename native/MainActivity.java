package com.prompter.studio;

import android.os.Build;
import android.view.InputDevice;
import android.view.KeyEvent;
import android.webkit.WebView;

import com.getcapacitor.BridgeActivity;

/**
 * Bluetooth shutter remotes (tripods, selfie sticks) present themselves as a keyboard and
 * usually send VOLUME_UP. Android normally turns that into a system volume change before the
 * web page sees it. Here keys from EXTERNAL devices are consumed and forwarded to the page as
 * a 'prompter-remote' event; the phone's own volume buttons keep working as usual.
 */
public class MainActivity extends BridgeActivity {

    @Override
    public boolean dispatchKeyEvent(KeyEvent event) {
        String name = remoteKeyName(event.getKeyCode());
        if (name != null && isExternalDevice(event)) {
            if (event.getAction() == KeyEvent.ACTION_DOWN && event.getRepeatCount() == 0) {
                sendToPage(name);
            }
            return true; // consumed: no volume change, no system camera/media action
        }
        return super.dispatchKeyEvent(event);
    }

    private static String remoteKeyName(int keyCode) {
        switch (keyCode) {
            case KeyEvent.KEYCODE_VOLUME_UP: return "VolumeUp";
            case KeyEvent.KEYCODE_VOLUME_DOWN: return "VolumeDown";
            case KeyEvent.KEYCODE_CAMERA: return "Camera";
            case KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE: return "MediaPlayPause";
            case KeyEvent.KEYCODE_HEADSETHOOK: return "HeadsetHook";
            default: return null;
        }
    }

    private static boolean isExternalDevice(KeyEvent event) {
        InputDevice device = event.getDevice();
        if (device == null || device.isVirtual()) return false;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) return device.isExternal();
        // Older Android: Bluetooth HID devices report a vendor id, built-in keys usually do not
        return device.getVendorId() != 0;
    }

    private void sendToPage(String key) {
        if (getBridge() == null) return;
        WebView webView = getBridge().getWebView();
        if (webView == null) return;
        webView.evaluateJavascript(
            "window.dispatchEvent(new CustomEvent('prompter-remote',{detail:{key:'" + key + "'}}));",
            null);
    }
}

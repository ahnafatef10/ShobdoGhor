package com.shobdoghor.app;
import android.app.Activity;import android.os.Bundle;import android.webkit.*;import android.speech.tts.TextToSpeech;import java.util.Locale;
import android.content.res.Configuration;
public class MainActivity extends Activity{
 WebView w;TextToSpeech t;boolean splash=true,dark;
 protected void onCreate(Bundle b){super.onCreate(b);
  // light unless the user picked another theme; the window stays splash blue until the page says it is done
  colors(getPreferences(MODE_PRIVATE).getBoolean("dark",false));
  t=new TextToSpeech(this,new TextToSpeech.OnInitListener(){public void onInit(int s){}});
  w=new WebView(this);w.getSettings().setJavaScriptEnabled(true);w.getSettings().setDomStorageEnabled(true);
  w.setBackgroundColor(0);
  w.addJavascriptInterface(this,"A");setContentView(w);w.loadUrl("file:///android_asset/index.html");
  // safety net in case the page never reports back
  w.postDelayed(new Runnable(){public void run(){endSplash();}},8000);}
 void endSplash(){if(splash){splash=false;colors(dark);}}
 @JavascriptInterface public void splashDone(){runOnUiThread(new Runnable(){public void run(){endSplash();}});}
 boolean night(){return (getResources().getConfiguration().uiMode&Configuration.UI_MODE_NIGHT_MASK)==Configuration.UI_MODE_NIGHT_YES;}
 void colors(boolean d){
  dark=d;
  getWindow().setStatusBarColor(d&&!splash?0xff172257:0xff2F46D8);
  getWindow().setNavigationBarColor(splash?0xff2F46D8:d?0xff0A0F22:0xff000000);
  if(!splash)getWindow().setBackgroundDrawable(new android.graphics.drawable.ColorDrawable(d?0xff0A0F22:0xffF5F8FF));}
 @JavascriptInterface public boolean systemDark(){return night();}
 @JavascriptInterface public void theme(final boolean d){
  getPreferences(MODE_PRIVATE).edit().putBoolean("dark",d).apply();
  runOnUiThread(new Runnable(){public void run(){colors(d);}});}
 @JavascriptInterface public void speak(String s,String l){t.setLanguage(Locale.forLanguageTag(l));t.speak(s,TextToSpeech.QUEUE_FLUSH,null,"w");}
 public void onConfigurationChanged(Configuration c){super.onConfigurationChanged(c);w.evaluateJavascript("window.onSystemTheme&&onSystemTheme()",null);}
 public void onBackPressed(){if(w.canGoBack())w.goBack();else super.onBackPressed();}
 protected void onDestroy(){t.shutdown();super.onDestroy();}
}

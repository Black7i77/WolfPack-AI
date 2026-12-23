#!/bin/bash
set -euo pipefail
input=$(realpath "${1:?Pass your single HTML file}")
id=${2:?Pass a short lowercase project id}
[[ "$id" =~ ^[a-z][a-z0-9]{0,29}$ ]] || exit 2
cd "$(dirname "$0")"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
m=$tmp/app/src/main
mkdir -p "$m/assets" "$m/java/dev/wolfpack/studio" build
cp "$input" "$m/assets/index.html"
cp -r app/src/main/res "$m/"
sed -e '/android.permission.INTERNET/d' -e "s/WolfPack AI/$id/" app/src/main/AndroidManifest.xml > "$m/AndroidManifest.xml"
cat > "$m/java/dev/wolfpack/studio/MainActivity.java" <<'JAVA'
package dev.wolfpack.studio;
import android.webkit.*;
public class MainActivity extends android.app.Activity {
 public void onCreate(android.os.Bundle b){
  super.onCreate(b);
  WebView w=new WebView(this);
  setContentView(w);
  WebSettings s=w.getSettings();
  s.setAllowFileAccess(false);s.setAllowContentAccess(false);
  s.setBlockNetworkLoads(true);s.setJavaScriptEnabled(true);
  w.setWebViewClient(new WebViewClient(){
   public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest r){return true;}
  });
  try(java.io.InputStream in=getAssets().open("index.html")){
   java.io.ByteArrayOutputStream out=new java.io.ByteArrayOutputStream();
   byte[] buf=new byte[8192];int n;
   while((n=in.read(buf))!=-1)out.write(buf,0,n);
   w.loadDataWithBaseURL("https://offline.invalid/",out.toString("UTF-8"),"text/html","UTF-8",null);
  }catch(Exception e){finish();}
 }
}
JAVA
sed "s/dev.wolfpack.studio.pack/dev.wolfpack.export.$id/g;s/WolfPack-AI-v0.3.0.apk/$id.apk/g" build-apk.sh > "$tmp/build-apk.sh"
bash "$tmp/build-apk.sh"
cp "$tmp/build/$id.apk" build/

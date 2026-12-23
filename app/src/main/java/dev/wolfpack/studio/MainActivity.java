package dev.wolfpack.studio;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.WindowInsets;
import android.view.View;
import android.webkit.WebMessage;
import android.webkit.WebMessagePort;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

import java.io.ByteArrayInputStream;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.InputStream;
import java.io.OutputStream;
import java.io.IOException;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import javax.net.ssl.HttpsURLConnection;
import org.json.JSONObject;

/** The activity owns the trusted document, Android exports and the opt-in relay.
 *  There is deliberately no addJavascriptInterface in the preview or the parent. */
public final class MainActivity extends Activity {
    private static final String ORIGIN="https://wolfpack.invalid";
    private static final String HOME=ORIGIN+"/index.html";
    private static final int EXPORT=93;
    private final ExecutorService io=Executors.newFixedThreadPool(2);
    private WebView web;
    private WebMessagePort port;
    private String pending;
    private volatile HttpsURLConnection connection;
    private volatile String activeId="";
    private boolean closed=false;
    private boolean backQueued=false;

    @SuppressLint("SetJavaScriptEnabled")
    @SuppressWarnings("deprecation")
    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        final FrameLayout root=new FrameLayout(this);
        root.setBackgroundColor(Color.rgb(12,13,25));
        web=new WebView(this);
        web.setBackgroundColor(Color.rgb(11,12,23));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        if (Build.VERSION.SDK_INT>=30) {
            getWindow().setDecorFitsSystemWindows(false);
            root.setOnApplyWindowInsetsListener((view,insets)->{
                Insets pads=insets.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
                view.setPadding(pads.left,pads.top,pads.right,pads.bottom);
                return WindowInsets.CONSUMED;
            });
        } else {
            root.setFitsSystemWindows(true);
        }
        root.addView(web,new FrameLayout.LayoutParams(-1,-1));
        setContentView(root);
        WebSettings s=web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setJavaScriptCanOpenWindowsAutomatically(false);
        s.setSupportMultipleWindows(false);
        s.setGeolocationEnabled(false);
        s.setCacheMode(WebSettings.LOAD_NO_CACHE);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        web.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r) {
                // The main page never navigates. Sandboxed previews may only use srcdoc.
                return r.isForMainFrame()||!"about".equals(r.getUrl().getScheme());
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r) {
                String url=r.getUrl().toString();
                if(url.startsWith(ORIGIN+"/")){
                    String name=url.substring(ORIGIN.length()+1);
                    if(name.equals("wolf.png")||name.matches("index\\.html|studio\\.css|(studio|builders|office)\\.js|(mono|grotesk|sans)\\.ttf")){
                        String mime=name.equals("wolf.png")?"image/png":name.endsWith(".html")?"text/html":name.endsWith(".ttf")?"font/ttf":
                            name.endsWith(".css")?"text/css":"application/javascript";
                        try{
                            InputStream stream=getAssets().open(name);
                            return new WebResourceResponse(mime,(name.endsWith(".ttf")||name.equals("wolf.png"))?null:"UTF-8",stream);
                        }catch(IOException ignored){}
                    }
                }
                return new WebResourceResponse("text/plain","UTF-8",403,"Blocked",null,new ByteArrayInputStream(new byte[0]));
            }
            @Override public void onPageFinished(WebView v,String url) {
                if(!HOME.equals(url)||closed||port!=null)return;
                WebMessagePort[] pair=v.createWebMessageChannel();
                port=pair[0];
                port.setWebMessageCallback(new WebMessagePort.WebMessageCallback(){
                    @Override public void onMessage(WebMessagePort p,WebMessage m){
                        if(closed||!HOME.equals(web.getUrl())||p!=port)return;
                        try { handle(new JSONObject(m.getData())); }
                        catch(Exception bad){ post("notice","","Could not complete this action."); }
                    }
                });
                v.postWebMessage(new WebMessage("wolfpack:ready",new WebMessagePort[]{pair[1]}),Uri.parse(ORIGIN));
            }
        });
        web.loadUrl(HOME);
    }
    private void post(String type,String id,String text){
        runOnUiThread(()->{
            if(closed||port==null)return;
            try{
                JSONObject m=new JSONObject().put("type",type).put("key",id).put("text",text);
                port.postMessage(new WebMessage(m.toString()));
            }catch(Exception ignored){}
        });
    }
    private void handle(JSONObject m)throws Exception{
        String type=m.getString("type"),text=m.optString("text","");
        if(text.length()>180000)throw new IOException();
        switch(type){
            case "github":
                if(text.matches("[a-zA-Z0-9-]{1,39}/[a-zA-Z0-9_-][a-zA-Z0-9_.-]{0,99}")){
                    try{startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse("https://github.com/"+text+"/upload/main")));}
                    catch(Exception ex){post("notice","","No browser available");}
                }
                break;
            case "exit":finish();break;
            case "copy":
                ((ClipboardManager)getSystemService(CLIPBOARD_SERVICE)).setPrimaryClip(ClipData.newPlainText("WolfPack HTML",text));
                post("notice","","Code copied");break;
            case "save":
                if(pending!=null)return;
                pending=text;
                Intent intent=new Intent(Intent.ACTION_CREATE_DOCUMENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                
                String name=m.optString("name","WolfPack.html");
                intent.setType(name.endsWith(".html")?"text/html":"text/plain");
                intent.putExtra(Intent.EXTRA_TITLE,name.matches("[A-Za-z0-9_-]{1,80}\\.(html|cpp|py|js)")?name:"WolfPack.html");
                try{startActivityForResult(intent,EXPORT);}
                catch(Exception ex){pending=null;post("notice","","No file picker is available.");}
                break;
            case "call":
                final String id=m.getString("key");
                activeId=id;
                io.execute(()->callRelay(m,id));
                break;
            case "cancel":cancel();break;
            default:break;
        }
    }
    @Override protected void onActivityResult(int code,int result,Intent data) {
        super.onActivityResult(code,result,data);
        if(code!=EXPORT)return;
        final String body=pending;pending=null;
        if(result!=RESULT_OK||data==null||data.getData()==null||body==null){
            post("notice","","Export cancelled");return;
        }
        final Uri uri=data.getData();
        io.execute(()->{
            try(OutputStream out=getContentResolver().openOutputStream(uri,"wt")){
                if(out==null)throw new IOException();
                out.write(body.getBytes(StandardCharsets.UTF_8));out.flush();
            }catch(Exception ex){post("notice","","Couldn’t save the file. Try another folder.");return;}
            post("notice","","HTML file saved");
        });
    }
    private void cancel(){
        activeId="";
        final HttpsURLConnection c=connection;
        if(c!=null&&!io.isShutdown())io.execute(c::disconnect);
    }
    private void callRelay(JSONObject m,String id){
        HttpsURLConnection c=null;
        try{
            String origin=m.getString("url"),token=m.getString("token"),role=m.getString("role");
            if(!origin.matches("https://[a-zA-Z0-9.-]+(:[0-9]{1,5})?")||
               !token.matches("[a-zA-Z0-9_-]{24,160}")||token.startsWith("sk-")||
               !role.matches("alpha|shadow|hunter"))throw new IOException();
            byte[] body=new JSONObject().put("role",role).put("data",m.getJSONObject("data")).toString().getBytes(StandardCharsets.UTF_8);
            if(!id.equals(activeId))return;
            c=(HttpsURLConnection)new URL(origin+"/v1/pack").openConnection();
            connection=c;
            c.setInstanceFollowRedirects(false);
            c.setConnectTimeout(12000);c.setReadTimeout(160000);
            c.setRequestMethod("POST");c.setDoOutput(true);
            c.setRequestProperty("Content-Type","application/json");
            c.setRequestProperty("Authorization","Bearer "+token);
            c.setRequestProperty("Accept","application/x-ndjson");
            c.setFixedLengthStreamingMode(body.length);
            try(OutputStream out=c.getOutputStream()){out.write(body);}
            int status=c.getResponseCode();
            if(status!=200){
                post("error",id,status==401?"Pairing token rejected. Check your server settings.":"Server returned HTTP "+status+". Check the relay and try again.");
                return;
            }
            int length=0;
            try(BufferedReader reader=new BufferedReader(new InputStreamReader(c.getInputStream(),StandardCharsets.UTF_8))){
                String line;
                while(id.equals(activeId)&&(line=reader.readLine())!=null){
                    length+=line.length();if(length>2500000)throw new IOException();
                    if(line.isEmpty())continue;
                    JSONObject event=new JSONObject(line);
                    String kind=event.getString("type");
                    String value=event.optString("text","");
                    if(kind.equals("chunk")&&role.equals("shadow")){post("chunk",id,value);continue;}
                    if(kind.equals("done")){post("done",id,value);return;}
                    if(kind.equals("error")){post("error",id,value.substring(0,Math.min(260,value.length())));return;}
                    throw new IOException();
                }
            }
            throw new IOException();
        }catch(Exception ex){
            if(id.equals(activeId))post("error",id,"No complete response. Check the HTTPS server address, network and relay configuration.");
        }finally{
            if(c!=null)c.disconnect();
            if(connection==c)connection=null;
        }
    }
    @Override public void onBackPressed(){
        if(port==null||backQueued){finish();return;}
        backQueued=true;post("back","","");
        web.postDelayed(()->backQueued=false,170);
    }
    @Override protected void onPause(){web.onPause();super.onPause();}
    @Override protected void onResume(){super.onResume();if(web!=null)web.onResume();}
    @Override protected void onDestroy(){
        closed=true;cancel();io.shutdown();
        if(port!=null)port.close();
        web.stopLoading();web.destroy();super.onDestroy();
    }
}

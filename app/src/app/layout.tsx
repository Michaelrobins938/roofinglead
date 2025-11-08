import '@/styles/layout-reset.css';
import '@/styles/design-system.css';
import './globals.css';

import Script from 'next/script';

import { NextAuthProvider } from "./providers";
import { ToastProvider } from "@/components/ui/toast-system";
import { TenantProvider } from "@/components/tenant/TenantProvider";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body className="min-h-screen bg-surface text-text font-smooth">
        <Script id="remove-fdprocessedid" strategy="beforeInteractive">
          {`(function(){
  var attr = 'fdprocessedid';
  var slice = Array.prototype.slice;

  function cleanse(root){
    if(!root) return;
    if(root.nodeType === 1 && root.removeAttribute && root.hasAttribute(attr)){
      root.removeAttribute(attr);
    }
    if(root.querySelectorAll){
      slice.call(root.querySelectorAll('[' + attr + ']')).forEach(function(node){
        node.removeAttribute(attr);
      });
    }
  }

  cleanse(document);

  if(typeof MutationObserver !== 'undefined'){
    var observer = new MutationObserver(function(mutations){
      mutations.forEach(function(mutation){
        if(mutation.type === 'attributes' && mutation.attributeName === attr){
          mutation.target.removeAttribute(attr);
        }
        slice.call(mutation.addedNodes || []).forEach(function(node){
          cleanse(node);
        });
      });
    });
    observer.observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: [attr] });
  }

  document.addEventListener('readystatechange', function(){
    if(document.readyState === 'interactive' || document.readyState === 'complete'){
      cleanse(document);
    }
  });
})();`}
        </Script>
        <NextAuthProvider>
          <TenantProvider>
            <ToastProvider>
              {children}
            </ToastProvider>
          </TenantProvider>
        </NextAuthProvider>
      </body>
    </html>
  );
}

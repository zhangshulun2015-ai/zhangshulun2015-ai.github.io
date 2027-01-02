/* 逍遥居灯箱：全屏大图，左右按钮 / 滑动 / 键盘切换，手机可用。
   用法：给图片容器加 class="photos" 或给 img 加 data-lightbox，自动绑定；
   或手动 XYJLightbox.open([{src,alt},...], index)。 */
(function(){
"use strict";
var items=[],idx=0,root=null,imgEl=null,countEl=null,spinEl=null,lastFocus=null;
function build(){
  if(root)return;
  root=document.createElement("div");root.className="lb";root.setAttribute("role","dialog");
  root.setAttribute("aria-modal","true");root.setAttribute("aria-label","照片大图");
  root.innerHTML='<div class="lb-spin">载入中</div><figure><img alt=""></figure>'
    +'<button type="button" class="lb-close" aria-label="关闭">\u00d7</button>'
    +'<button type="button" class="lb-prev" aria-label="上一张">\u2039</button>'
    +'<button type="button" class="lb-next" aria-label="下一张">\u203a</button>'
    +'<div class="lb-count"></div>';
  document.body.appendChild(root);
  imgEl=root.querySelector("img");countEl=root.querySelector(".lb-count");
  spinEl=root.querySelector(".lb-spin");
  root.querySelector(".lb-close").addEventListener("click",close);
  root.querySelector(".lb-prev").addEventListener("click",function(e){e.stopPropagation();step(-1);});
  root.querySelector(".lb-next").addEventListener("click",function(e){e.stopPropagation();step(1);});
  root.addEventListener("click",function(e){if(e.target===root||e.target.tagName==="FIGURE")close();});
  imgEl.addEventListener("load",function(){imgEl.classList.add("ready");spinEl.style.display="none";});
  var x0=null,y0=null;
  root.addEventListener("touchstart",function(e){
    x0=e.changedTouches[0].clientX;y0=e.changedTouches[0].clientY;},{passive:true});
  root.addEventListener("touchend",function(e){
    if(x0===null)return;
    var dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;
    if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.4)step(dx<0?1:-1);
    else if(dy>90&&Math.abs(dy)>Math.abs(dx)*1.4)close();
    x0=y0=null;},{passive:true});
  document.addEventListener("keydown",function(e){
    if(!root.classList.contains("on"))return;
    if(e.key==="Escape")close();
    else if(e.key==="ArrowLeft")step(-1);
    else if(e.key==="ArrowRight")step(1);
  });
}
function show(){
  var it=items[idx];if(!it)return;
  imgEl.classList.remove("ready");spinEl.style.display="";
  imgEl.alt=it.alt||"";imgEl.src=it.src;
  if(imgEl.complete&&imgEl.naturalWidth){imgEl.classList.add("ready");spinEl.style.display="none";}
  countEl.textContent=(idx+1)+" / "+items.length;
  [idx-1,idx+1].forEach(function(i){
    var n=items[(i+items.length)%items.length];
    if(n&&n!==it){var p=new Image();p.src=n.src;}
  });
}
function step(d){idx=(idx+d+items.length)%items.length;show();}
function open(list,i){
  build();items=list;idx=i||0;lastFocus=document.activeElement;
  root.classList.add("on");document.body.classList.add("lb-open");show();
  root.querySelector(".lb-close").focus();
}
function close(){
  root.classList.remove("on");document.body.classList.remove("lb-open");
  imgEl.removeAttribute("src");
  if(lastFocus&&lastFocus.focus)lastFocus.focus();
}
window.XYJLightbox={open:open,close:close};
function bind(){
  var groups={};
  document.querySelectorAll(".photos img,[data-lightbox]").forEach(function(el){
    var box=el.closest(".photos")||document.body;
    var key=el.getAttribute("data-lightbox-group")||(box===document.body?"_":(box.dataset.lbGroup=box.dataset.lbGroup||Math.random().toString(36).slice(2)));
    (groups[key]=groups[key]||[]).push(el);
    el.setAttribute("tabindex","0");el.setAttribute("role","button");
    el.setAttribute("aria-label",(el.alt||"照片")+"，点开看大图");
    function go(){
      var list=groups[key].map(function(x){
        return{src:x.getAttribute("data-full")||x.currentSrc||x.src,alt:x.alt};});
      open(list,groups[key].indexOf(el));
    }
    el.addEventListener("click",go);
    el.addEventListener("keydown",function(e){
      if(e.key==="Enter"||e.key===" "){e.preventDefault();go();}});
  });
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",bind);
else bind();
})();

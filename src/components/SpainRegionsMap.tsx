"use client";
import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";

const spots = [
  {id:"middelhavskysten",label:"Middelhavskysten",lat:38.5,lng:-0.5},
  {id:"nord-spania",label:"Nord-Spania og Atlanterhavskysten",lat:43.1,lng:-5.0},
  {id:"innlandet",label:"Innlandet",lat:39.6,lng:-4.0},
  {id:"oyene",label:"Balearene",lat:39.7,lng:2.7},
  {id:"oyene",label:"Kanariøyene",lat:28.3,lng:-16.5},
];

export function SpainRegionsMap(){
 const node=useRef<HTMLDivElement>(null);

 useEffect(()=>{
   const element=node.current;
   if(!element)return;

   let map: import("leaflet").Map | undefined;
   let disposed=false;
   let observer: IntersectionObserver | undefined;

   const initialize=async()=>{
     if(disposed || map)return;
     const {default:L}=await import("leaflet");
     if(disposed || !node.current)return;

     map=L.map(node.current,{scrollWheelZoom:false,worldCopyJump:false});
     L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{
       maxZoom:18,
       attribution:"&copy; OpenStreetMap contributors",
     }).addTo(map);

     spots.forEach(p=>{
       const markerIcon=L.divIcon({
         className:"zeneco-map-marker-wrap",
         html:'<span class="zeneco-map-marker" aria-hidden="true"><span></span></span>',
         iconSize:[30,38],
         iconAnchor:[15,34],
       });
       const marker=L.marker([p.lat,p.lng],{icon:markerIcon,title:p.label,alt:p.label}).addTo(map!);
       marker.bindTooltip(p.label);
       marker.on("click",()=>{
         document.getElementById(p.id)?.scrollIntoView({behavior:"smooth",block:"start"});
         history.replaceState(null,"","#"+p.id);
       });
     });
     map.fitBounds([[27,-18],[44,5]],{padding:[18,18]});
   };

   if("IntersectionObserver" in window){
     observer=new IntersectionObserver(entries=>{
       if(entries.some(entry=>entry.isIntersecting)){
         observer?.disconnect();
         void initialize();
       }
     },{rootMargin:"400px 0px"});
     observer.observe(element);
   }else{
     void initialize();
   }

   return()=>{
     disposed=true;
     observer?.disconnect();
     map?.remove();
   };
 },[]);

 return <div className="area-guide-map my-8 rounded-xl border border-slate-200 p-3">
   <p className="mb-3 text-sm">Velg en markør på kartet for å gå til avsnittet. Markørene representerer større landsdeler, ikke eksakte regiongrenser.</p>
   <div ref={node} style={{height:390,width:"100%",zIndex:0}} role="region" aria-label="Kart over Spania med klikkbare områdevalg"/>
 </div>;
}

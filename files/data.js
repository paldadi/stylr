/* Beispieldaten. Später durch Supabase-Abfragen ersetzen (siehe api in app.js). */
const CATS = ["Tops","T-Shirts","Shirts","Pants","Jeans","Jackets","Shoes","Accessories"];
const STYLES = ["Casual","Streetwear","Minimal","Old Money","Smart Casual","Quiet Luxury"];
const OCCASIONS = ["Everyday","School","Date","Party","Business","Special Event"];
const WEATHER = ["Sunny","Rainy","Cold","Warm"];
const COLORS = {Cream:"#E8E0D0",White:"#F7F5F0",Black:"#2B2A27",Taupe:"#A99C8A",Navy:"#2E3A4D",Camel:"#B58F63",Olive:"#6E6B4A",Grey:"#9A9892",Blue:"#6F8AA8"};
const SLOTS = {top:["Tops","T-Shirts","Shirts"],bottom:["Pants","Jeans"],layer:["Jackets"],shoes:["Shoes"],acc:["Accessories"]};

const ITEMS = [
 {id:1,name:"Ribbed Knit Top",cat:"Tops",color:"Cream",brand:"Arket",style:"Minimal"},
 {id:2,name:"Cashmere Crew",cat:"Tops",color:"Camel",brand:"Massimo Dutti",style:"Quiet Luxury"},
 {id:3,name:"Heavy Cotton Tee",cat:"T-Shirts",color:"White",brand:"COS",style:"Casual"},
 {id:4,name:"Boxy Graphic Tee",cat:"T-Shirts",color:"Black",brand:"Stüssy",style:"Streetwear"},
 {id:5,name:"Poplin Shirt",cat:"Shirts",color:"White",brand:"COS",style:"Smart Casual"},
 {id:6,name:"Oxford Shirt",cat:"Shirts",color:"Blue",brand:"Ralph Lauren",style:"Old Money"},
 {id:7,name:"Pleated Trousers",cat:"Pants",color:"Taupe",brand:"Zara",style:"Quiet Luxury"},
 {id:8,name:"Tailored Pants",cat:"Pants",color:"Black",brand:"Arket",style:"Smart Casual"},
 {id:9,name:"Straight Jeans",cat:"Jeans",color:"Navy",brand:"Levi's",style:"Casual"},
 {id:10,name:"Baggy Jeans",cat:"Jeans",color:"Grey",brand:"Weekday",style:"Streetwear"},
 {id:11,name:"Wool Overcoat",cat:"Jackets",color:"Camel",brand:"Massimo Dutti",style:"Old Money"},
 {id:12,name:"Technical Shell",cat:"Jackets",color:"Olive",brand:"Arc'teryx",style:"Streetwear"},
 {id:13,name:"Leather Loafers",cat:"Shoes",color:"Black",brand:"Church's",style:"Old Money"},
 {id:14,name:"Minimal Sneakers",cat:"Shoes",color:"White",brand:"Common Projects",style:"Minimal"},
 {id:15,name:"Leather Tote",cat:"Accessories",color:"Camel",brand:"The Row",style:"Quiet Luxury"}
];

/* Explore: pieces = benötigte Teile (Kategorie + Farbe) */
const LOOKS = [
 {id:1,title:"Camel Season",style:"Quiet Luxury",tone:"#CDBBA2",h:1.35,pieces:[{cat:"Jackets",color:"Camel"},{cat:"Tops",color:"Cream"},{cat:"Pants",color:"Taupe"},{cat:"Shoes",color:"Black"}]},
 {id:2,title:"Campus Ease",style:"Casual",tone:"#DED5C8",h:1.0,pieces:[{cat:"T-Shirts",color:"White"},{cat:"Jeans",color:"Navy"},{cat:"Shoes",color:"White"}]},
 {id:3,title:"Night Shift",style:"Streetwear",tone:"#8A857B",h:1.5,pieces:[{cat:"Jackets",color:"Olive"},{cat:"T-Shirts",color:"Black"},{cat:"Jeans",color:"Grey"},{cat:"Shoes",color:"White"}]},
 {id:4,title:"Ivy League",style:"Old Money",tone:"#C4B7A3",h:1.2,pieces:[{cat:"Shirts",color:"Blue"},{cat:"Pants",color:"Taupe"},{cat:"Shoes",color:"Black"},{cat:"Accessories",color:"Camel"}]},
 {id:5,title:"Monday Meeting",style:"Smart Casual",tone:"#B9AE9C",h:1.4,pieces:[{cat:"Shirts",color:"White"},{cat:"Pants",color:"Black"},{cat:"Jackets",color:"Camel"},{cat:"Shoes",color:"Black"}]},
 {id:6,title:"Quiet Monochrome",style:"Minimal",tone:"#E6DFD3",h:1.1,pieces:[{cat:"Tops",color:"Cream"},{cat:"Pants",color:"Black"},{cat:"Shoes",color:"White"}]}
];

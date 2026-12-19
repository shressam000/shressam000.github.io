const projects = [
 {id:'fashionforward-origin',category:'INFO 380 · Product design & prototyping',title:'FashionForward Origin',
 problem:'For my product management class, my team was presented with a fashion retailer struggling to track shipments across its supply chain. We worked through stakeholder needs, prioritized features, and planned development sprints using Jira.',
 solution:'I built an interactive prototype that allows users to track shipments, view delays, and confirm deliveries in one place.',
 href:'https://shressam000.github.io/fashionforward-origin/',label:'Open original'},
 {id:'city-watch',category:'UW Protothon · Accessible design',title:'City Watch',
 problem:'City Watch is a mobile app concept designed during UW’s Protothon to help community members report local infrastructure issues, such as damaged sidewalks and potholes.',
 solution:'I focused on making the reporting process more accessible by reducing it from five steps to three, improving readability, and simplifying navigation.',
 src:'/underwater/assets/city-watch-cover.png',alt:'City Watch presentation by Samyak Shrestha',href:'https://www.figma.com/deck/uCtdWyMW5sbKem8Nsa4rK6',label:'View presentation'},
 {id:'zara',category:'INFO 331 · Research & information architecture',title:'ZARA Website Redesign',
 problem:'I explored how ZARA’s website could make online shopping easier without losing its visual identity. I looked at how users navigate the website, browse categories, and find products.',
 solution:'Using personas, sitemaps, user flows, and wireframes, I redesigned the navigation to make products easier to find.',
 src:'/underwater/assets/zara-cover.png',alt:'ZARA website redesign presentation cover',href:'/underwater/assets/zara-redesign.pdf',label:'Presentation slides',more:'/underwater/assets/zara-strategy.pdf'},
 {id:'bitefinder',title:'BiteFinder',category:'INFO 340 · React & Firebase',problem:'BiteFinder is a Seattle restaurant app my team built for INFO 340. We wanted people to be able to save a place for date night without losing it in a long list of restaurants they wanted to try.',solution:'I built the list pages in React so people could create a list, give it a description, and see the restaurants they saved together. I connected the lists to Firebase so each person could come back to their own lists after signing in.',src:'/bitefinder-demo/cover.svg',alt:'BiteFinder illustrated list preview',href:'https://info340-react-project.web.app/',label:'Open BiteFinder'}
];
if(typeof module!=='undefined')module.exports=projects;

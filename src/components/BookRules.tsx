import React from "react";
import {Problem,solve,v} from "../utils/workshop";
import {Num} from "./WorkshopModel";
import "./bookRules.css";

// Printed page numbering in Chapter VII. Use the same text in both views.
const rules = {
  add: {title:"ტოლმნიშვნელიანი წილადების შეკრება",page:10,
    lines:["ტოლმნიშვნელიანი წილადების შეკრებისას მნიშვნელი უცვლელი რჩება, ხოლო მრიცხველები იკრიბება."],
    example:"3/12 + 4/12 = 7/12"},
  subtract: {title:"ტოლმნიშვნელიანი წილადების გამოკლება",page:14,
    lines:["ტოლმნიშვნელიანი წილადების გამოკლებისას პირველი წილადის მრიცხველს აკლდება მეორე წილადის მრიცხველი, ხოლო მნიშვნელი რჩება უცვლელი."],
    example:"8/8 − 3/8 = 5/8"},
  compose: {title:"მთელი და წილადური ნაწილები",page:18,lines:[],
    example:"2 3/4 = 2 + 3/4"},
  improper:{title:"შერეული რიცხვის არაწესიერ წილადად ჩაწერა",page:18,
    lines:["მთელ რიცხვს ვამრავლებთ მნიშვნელზე.","მიღებულ რიცხვს ვუმატებთ მრიცხველს.","პასუხს ვწერთ მრიცხველში.","მნიშვნელი უცვლელი რჩება."],example:"2 1/4 = 9/4"},
  whole:{title:"მთელი რიცხვის წარმოდგენა",page:19,
    lines:["ნებისმიერი ნატურალური რიცხვი შეგვიძლია ჩავწეროთ როგორც წილადი რიცხვი."],example:"2 = 4/2 = 6/3 = 8/4"},
  carry:{title:"მთელი ნაწილის გამოყოფა",page:19,
    lines:["მრიცხველი გაყავი მნიშვნელზე.","თუ ნაშთი ნულია, პასუხი ნატურალური რიცხვია.","თუ ნაშთი ნულისგან განსხვავდება, განაყოფი ჩაწერე მთელ ნაწილად, ნაშთი – მრიცხველად, ხოლო მნიშვნელი უცვლელად დატოვე."],example:"7/3 = 2 1/3"},
  mixedAdd:{title:"შერეული რიცხვების შეკრება",page:24,
    lines:["შერეული რიცხვების შეკრებისას ცალკე ვკრებთ მთელ ნაწილს და ცალკე წილად ნაწილს."],example:"1 2/5 + 2 1/5 = 3 3/5"},
  mixedSub:{title:"შერეული რიცხვების გამოკლება",page:27,
    lines:["შერეული რიცხვების გამოკლებისას ცალ-ცალკე ვაკლებთ მთელ ნაწილებს და წილად ნაწილებს."],example:"2 3/5 − 1 2/5 = 1 1/5"},
  wholeSub:{title:"მთელი რიცხვიდან წილადის გამოკლება",page:28,
    lines:["რიცხვი 2 წარმოვადგინოთ როგორც 1 + 1 = 1 + 5/5."],example:"2 − 3/5 = 1 + 5/5 − 3/5 = 1 2/5"},
  borrow:{title:"ერთი მთელის დაშლა",page:28,
    lines:["გამოკლებამდე შევადაროთ შერეული რიცხვების წილადური ნაწილები.","2/8 < 5/8, ამიტომ 4 2/8 წარმოვადგინოთ როგორც 3 + 1 + 2/8."],example:"4 2/8 = 3 + 8/8 + 2/8 = 3 + 10/8"},
  common:{title:"სხვადასხვამნიშვნელიანი წილადების შეკრება და გამოკლება",page:37,
    lines:["მნიშვნელები უნდა გავხადოთ ერთნაირი.","ამისათვის ერთი ან ორივე წილადი ჩავწეროთ მისი ტოლი წილადის სახით.","როცა მნიშვნელები ერთნაირი გახდება, შევკრიბოთ ან გამოვაკლოთ მრიცხველები, ხოლო მნიშვნელი უცვლელი დავტოვოთ."],example:""},
  multiple:{title:"საერთო მნიშვნელის შერჩევა",page:37,
    lines:["თუ ერთი მნიშვნელი მეორის ჯერადია, საერთო მნიშვნელად შეგვიძლია ავიღოთ უფრო დიდი მნიშვნელი."],example:"4/15 + 1/5 = 4/15 + 3/15 = 7/15"}
}
type Rule=keyof typeof rules
function textWithNumbers(line:string){
 return line.split(/((?:\d+ )?\d+\/\d+)/g).map((part,i)=>{
 const m=part.match(/^(?:(\d+) )?(\d+)\/(\d+)$/)
 return m?<span key={i}><Num x={v(Number(m[1]||0),+m[2],+m[3])}/></span>:part
 })
}
function RuleText({id}:{id:Rule}){
 const {lines,example}=rules[id]
 return <div className="br-text">
 {lines.length>1?<ol>{lines.map(line=><li key={line}>{textWithNumbers(line)}</li>)}</ol>:lines.length===1?<p>{textWithNumbers(lines[0])}</p>:null}
 {example&&<div className="br-example">{textWithNumbers(example)}</div>}
 </div>
}
export function DictionaryRules(){
 return <section className="book-rules bg-white rounded-2xl p-5">
 <h3 className="font-bold text-indigo-900 mb-3">წესები და ნიმუშები წიგნიდან · VII თავი</h3>
 {(Object.keys(rules) as Rule[]).map(id=><details key={id}>
 <summary>{rules[id].title} <small>გვ. {rules[id].page}</small></summary>
 <RuleText id={id}/>
 </details>)}
 </section>
}
export function LessonRules({problem,stage}:{problem:Problem,stage:string,key?:string}){
 const {a,b,minus}=problem
 const {A,B,d,borrow}=solve(problem)
 const ids:Rule[]=[]
 const mixed=a.w>0&&b.w>0
 if(a.d===1||b.d===1){
 if(minus)ids.push('wholeSub','whole','subtract')
 else ids.push('compose')
 }else{
 if(a.d!==b.d){
 ids.push('common')
 if(d===a.d||d===b.d)ids.push('multiple')
 }
 if(borrow)ids.push('borrow')
 if(mixed)ids.push(minus?'mixedSub':'mixedAdd')
 ids.push(minus?'subtract':'add')
 if(!minus&&A%d+B%d>=d)ids.push('carry')
 }
 const active:Rule=stage==='borrow'?(mixed?'borrow':'wholeSub'):stage==='carry'?'carry':stage==='whole'&&mixed?(minus?'mixedSub':'mixedAdd'):['mark','combine'].includes(stage)?(minus?'subtract':'add'):ids[0]
 return <div className="book-rules">
 <details>
 <summary>წესი <small>სახელმძღვანელო · VII თავი</small></summary>
 {ids.map(id=><section key={id} className={id===active&&ids.length>1?'br-current':''}>
 <h4>{rules[id].title} <small>გვ. {rules[id].page}</small></h4>
 <RuleText id={id}/>
 </section>)}
 </details></div>
}

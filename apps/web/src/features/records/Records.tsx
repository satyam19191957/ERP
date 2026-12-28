import {useEffect,useState,type FormEvent} from "react"
import {useAuth} from "../auth/hooks/useAuth"
import Button from "../../shared/components/Button/Button"
import Input from "../../shared/components/Input/Input"
import Select from "../../shared/components/Select/Select"
import {addressKeys,list,save,RequestError,type Row} from "./api"
import "./records.css"

const labels:Row={legalName:"Legal name",baseCurrency:"Base currency",fiscalYearStartMonth:"Fiscal year start month",line1:"Address line 1",line2:"Address line 2",city:"City",region:"State or region",country:"Country",postalCode:"Postal code",taxId:"Tax ID",phone:"Phone",email:"Email",currency:"Currency",paymentTermId:"Payment term",receivableAccountId:"Receivable account",payableAccountId:"Payable account",accountId:"Tax account",rate:"Rate",code:"Code",name:"Name",treatment:"Treatment",precision:"Precision",date:"Date"}
const party=["legalName","currency","paymentTermId"]
const contact=["taxId","email","phone",...addressKeys]
const definitions:Record<string,{title:string,singular:string,fields:string[],columns:number,grant:string}>={
 company:{title:"Company",singular:"company",fields:["legalName","baseCurrency","fiscalYearStartMonth",...addressKeys],columns:0,grant:"settings:manage"},
 customers:{title:"Customers",singular:"customer",fields:[...party,"receivableAccountId",...contact],columns:3,grant:"sales:operate"},
 vendors:{title:"Vendors",singular:"vendor",fields:[...party,"payableAccountId",...contact],columns:3,grant:"purchase:operate"},
 taxes:{title:"Taxes",singular:"tax",fields:["code","name","rate","treatment","accountId"],columns:4,grant:"settings:manage"},
 currencies:{title:"Currencies",singular:"currency",fields:["code","precision"],columns:2,grant:"settings:manage"},
 "exchange-rates":{title:"Exchange rates",singular:"exchange rate",fields:["currency","date","rate"],columns:3,grant:"finance:post"}
}
const sources:Row={paymentTermId:"payment-terms",currency:"currencies",baseCurrency:"currencies",accountId:"accounts",payableAccountId:"accounts",receivableAccountId:"accounts"}
type Options=Record<string,{label:string,value:string}[]>
async function load(path:string){
 const options:Options={treatment:["exclusive","inclusive"].map(value=>({value,label:value})),
 fiscalYearStartMonth:Array.from({length:12},(_,i)=>({value:String(i+1),label:new Date(2026,i,1).toLocaleString(undefined,{month:"long"})}))}
 const missing:string[]=[]
 const [rows]=await Promise.all([list(path),...definitions[path].fields.filter(k=>sources[k]).map(async k=>{
 let items:Row[]
 try {
   items=await list(sources[k])
 } catch(error) {
   if(!(error instanceof RequestError) || error.status!==404) throw error
   missing.push(labels[k])
   return
 }
 options[k]=items.map(r=>({value:r.id && sources[k]!=="currencies"?r.id:r.code,label:sources[k]==="accounts"?r.code+" - "+r.name:r.name||r.code}))
 })])
 return {rows,options,missing}
}

export default function Records({path}:{path:string}){
 const [version,refresh]=useState(0)
 const {can}=useAuth()
 if(path!=="company"&&!can("master:read")) return <p>Access denied</p>
 return <><Panel path={path} version={0} changed={()=>refresh(v=>v+1)}/>
 {path==="currencies" && <Panel path="exchange-rates" version={version}/>}</>
}

function Panel({path,version,changed}:{path:string,version:number,changed?:()=>void}){
 const {can,renameCompany}=useAuth()
 const {title,singular,fields,columns,grant}=definitions[path]
 const editable=can(grant)|| (path==="customers"&&can("master:write"))
 const company=path==="company"
 const [data,setData]=useState<Awaited<ReturnType<typeof load>>>()
 const [editing,edit]=useState<Row|null>(null)
 const [errors,setErrors]=useState<Row>({})
 const [notice,setNotice]=useState("")
 const [busy,setBusy]=useState(false)
 const [revision,reload]=useState(0)
 useEffect(()=>{
 let active=true
 load(path).then(result=>{if(active){setData(result);if(company)edit(result.rows[0])}})
 .catch(error=>{if(active)setErrors({load:error.message})})
 return ()=>{active=false}
 },[path,version,revision,company])

 function open(row:Row|null){
 setNotice("");setErrors({});edit(row)
 }

 async function submit(event:FormEvent<HTMLFormElement>){
 event.preventDefault()
 if(!editable||busy)return
 const form=new FormData(event.currentTarget)
 const values:Row={}, invalid:Row={}
 for(const key of fields){
 const value=String(form.get(key)??"").trim()
 values[key]=value
 if(!value&&!optional.includes(key))invalid[key]=labels[key]+" is required."
 }
 if(values.email&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(values.email))invalid.email="Enter a valid email."
 if(path==="currencies"){
 values.code=values.code.toUpperCase()
 if(!/^[A-Z]{3}$/.test(values.code))invalid.code="Use a three-letter ISO code."
 if(!/^\d+$/.test(values.precision))invalid.precision="Enter a non-negative whole number."
 }
 if(values.rate && (!/^\d+(\.\d+)?$/.test(values.rate)||(path==="exchange-rates"&&!/[1-9]/.test(values.rate))))invalid.rate="Enter a valid decimal rate."
 setErrors(invalid);setNotice("")
 if(Object.keys(invalid).length)return
 setBusy(true)
 try{
 await save(path,values,editing?.id)
 if(company)renameCompany(values.legalName)
 else edit(null)
 setNotice("Saved successfully.")
 reload(v=>v+1);changed?.()
 }catch(error){
 const message=error instanceof Error?error.message:"Save failed."
 if(error instanceof RequestError){
 const mapped:Row={}
 for(const [key,msg] of Object.entries(error.fields))mapped[key.split(".").pop()!]=String(msg)
 setErrors({...mapped,form:company&&error.status===403?"You do not have permission to edit the company.":company&&error.status===409?"The base currency is locked because a journal has been posted.":message})
 }else setErrors({form:message})
 }finally{setBusy(false)}
 }

 const label=(key:string)=>path==="currencies"&&key==="code"?"ISO code":labels[key]
 return <section className="records">
 <header><h2>{title}</h2>
 {editable&&!editing&&data&&!company&&<Button onClick={()=>open({})}>Create {singular}</Button>}</header>
 {path==="exchange-rates"&&<p>Units of foreign currency per 1 unit of the company currency.</p>}
 {errors.load?<p role="alert">{errors.load} <Button onClick={()=>{setErrors({});reload(v=>v+1)}}>Retry</Button></p>:!data&&<p role="status">Loading...</p>}
 {notice&&<p role="status">{notice}</p>}
 {editing&&data&&<form noValidate onSubmit={submit} key={editing.id||"new"}>
 {!company&&<h3>{editing.id?"Edit":"Create"} {singular}</h3>}
 {data.missing.length>0&&<p role="status">Lookup unavailable for {data.missing.join(", ")}. Enter the exact code or ID from your ERP.</p>}
 <fieldset disabled={!editable||busy}>
 {fields.map(k=>{
 const props={name:k,label:label(k),error:errors[k],required:!optional.includes(k),defaultValue:editing[k]??(k==="precision"?"2":"")}
 return data.options[k]?<Select key={k} {...props} options={data.options[k]}/>:<Input key={k} {...props} type={k==="email"||k==="date"?k:"text"} inputMode={k==="rate"?"decimal":undefined}/>
 })}
 </fieldset>
 {errors.form&&<p role="alert">{errors.form}</p>}
 {editable?<footer><Button type="submit" isLoading={busy}>Save</Button>{!company&&<Button variant="secondary" disabled={busy} onClick={()=>open(null)}>Cancel</Button>}</footer>:<p>Read only</p>}
 </form>}
 {data&&!company&&<div className="record-list">
 {!data.rows.length?<p>No {title.toLowerCase()} yet</p>:<table aria-label={title}>
 <thead><tr>{fields.slice(0,columns).map(k=><th key={k}>{label(k)}</th>)}{editable&&columns>=3&&path!=="exchange-rates"&&<th>Actions</th>}</tr></thead>
 <tbody>{data.rows.map(row=><tr key={row.id||row.code||row.currency+row.date}>
 {fields.slice(0,columns).map(k=><td key={k}>{k==="date"?new Date(row.date.slice(0,10)+"T00:00:00").toLocaleDateString():data.options[k]?.find(o=>o.value===row[k])?.label??(k==="paymentTermId"?row.termName:row[k])}</td>)}
 {editable&&columns>=3&&path!=="exchange-rates"&&<td><Button variant="secondary" disabled={busy} onClick={()=>open(row)}>Edit</Button></td>}
 </tr>)}</tbody></table>}
 </div>}
 </section>
}
const optional=["phone","email","taxId","line2"]

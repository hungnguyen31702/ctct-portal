import { Frame } from '@/journey28/Frame'
export default async function Page({searchParams}:{searchParams:Promise<{id?:string}>}){
const {id}=await searchParams
return <Frame tab="sim" id={typeof id==='string'?id:''}/>
}

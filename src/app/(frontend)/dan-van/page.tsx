import { Frame } from '@/journey28/Frame'
export default async function Page({searchParams}:{searchParams:Promise<{id?:string}>}){
const {id}=await searchParams
return <Frame tab="map" id={typeof id==='string'?id:''}/>
}

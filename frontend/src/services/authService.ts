import {request} from './guard';
import {UserProfile,LoginCredentials} from '../types/user';
async function account(path:string,body?:object):Promise<UserProfile>{
  const u=await request(path,body?'POST':'GET',body);
  return {...u,id:String(u.id),role:u.role==='ADMIN'?'Admin':'Inspector'};
}
export const authService={
 getCurrentUser:()=>account('me'),
 loginWithEmail:(user:string|LoginCredentials,password:string,adminEntry=false)=>
   account(adminEntry?'login/admin':'login',typeof user==='string'?{email:user,password}:user),
 register:(name:string,email:string,password:string)=>account('register',{name,email,password}),
 logout:()=>request('logout','POST')
};
export default authService;

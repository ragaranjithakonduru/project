import {Router} from "express";
import {protect,adminOnly} from "../middleware/auth.js";
import User from "../models/User.js";
import Post from "../models/Post.js";
const router=Router();
// Reports are protected by both an authenticated admin session and a second password check.
router.post("/summary",protect,adminOnly,async(req,res,next)=>{
 try{
  if(!process.env.ADMIN_REPORT_PASSWORD || req.body.reportPassword!==process.env.ADMIN_REPORT_PASSWORD)
   return res.status(403).json({message:"Incorrect report password"});
  const [users,posts,byCategory]=await Promise.all([
   User.countDocuments(),Post.countDocuments(),
   Post.aggregate([{$group:{_id:"$category",count:{$sum:1}}},{$sort:{count:-1}}])
  ]);
  res.json({generatedAt:new Date(),totalEmployees:users,totalPosts:posts,postsByCategory:byCategory});
 }catch(e){next(e);}
});
router.post("/employees.csv",protect,adminOnly,async(req,res,next)=>{
 try{
  if(!process.env.ADMIN_REPORT_PASSWORD || req.body.reportPassword!==process.env.ADMIN_REPORT_PASSWORD)
   return res.status(403).json({message:"Incorrect report password"});
  const users=await User.find().select("name email employeeId company department role verified active createdAt").lean();
  const headers=["Name","Email","Employee ID","Company","Department","Role","Verified","Active","Registered"];
  const esc=v=>`"${String(v??"").replaceAll('"','""')}"`;
  const rows=users.map(u=>[u.name,u.email,u.employeeId,u.company,u.department,u.role,u.verified,u.active,u.createdAt].map(esc).join(","));
  res.setHeader("Content-Type","text/csv");
  res.setHeader("Content-Disposition",'attachment; filename="cew-employee-report.csv"');
  res.send([headers.map(esc).join(","),...rows].join("\\n"));
 }catch(e){next(e);}
});
export default router;

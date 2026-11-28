import mongoose from 'mongoose';
const roomSchema=new mongoose.Schema({name:{type:String,required:true,trim:true},description:{type:String,default:''},isGroup:{type:Boolean,default:true},members:[{type:mongoose.Schema.Types.ObjectId,ref:'User'}],admins:[{type:mongoose.Schema.Types.ObjectId,ref:'User'}],createdBy:{type:mongoose.Schema.Types.ObjectId,ref:'User'}},{timestamps:true});
export default mongoose.model('Room',roomSchema);

import mongoose from 'mongoose';
const userSchema = new mongoose.Schema({name:{type:String,required:true,trim:true},email:{type:String,required:true,unique:true,lowercase:true},password:{type:String,required:true},role:{type:String,enum:['user','admin'],default:'user'},avatar:{type:String,default:''},bio:{type:String,default:''},online:{type:Boolean,default:false},lastSeen:{type:Date}}, {timestamps:true});
userSchema.methods.toJSON=function(){const o=this.toObject();delete o.password;return o};
export default mongoose.model('User',userSchema);


import mongoose, { model, Schema } from "mongoose";

mongoose.connect("mongodb+srv://shivanshsandilya10:cvansh10@cluster0.ox8tg.mongodb.net/")
const UserSchema =new Schema ({
    firstname : String,
    lastname : String ,
    username : {type : String , unique : true},
    password : String
})



const ContentSchema = new Schema({
    title : String,
    link : String,
    tags : [{type : mongoose.Types.ObjectId ,ref : 'Tag'}],
    type: String ,
    userId :{type : mongoose.Types.ObjectId ,ref : 'User' , required : true} ,
    discription : String,
    


})

const LinkSchema = new Schema({
    hash : String ,
    userId : {type :mongoose.Types.ObjectId , ref : 'User' , required : true , unique : true}
})
export const LinkModel = model("Links" , LinkSchema)
export const UserModel =  model ( "User" ,UserSchema )
export const ContentModel =  model ( "content" ,ContentSchema )
 


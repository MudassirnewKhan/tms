import { Request,Response,NextFunction } from "express";
import jwt from 'jsonwebtoken';

export interface AuthRequest extends Request {
    user?: { userId: string}
}

export const authenticateToken = (req: AuthRequest ,res : Response , Next: NextFunction)=>{

    const token =req.headers['authorization']?.split(' ')[1];

    if(!token){
        return res.status(401).json({message:'Access Token Required'});
    }

    jwt.verify(token, 'secret-key',(err:any ,user:any)=>{
        if (err) return res.status(403).json({ error: 'Invalid token' });


        req.user =user as { userId: string };
        Next();

        

    
});

};

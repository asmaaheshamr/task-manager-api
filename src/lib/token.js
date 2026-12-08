import jwt from 'jsonwebtoken';
import { config } from 'dotenv'
config();


export const createToken = (userId, res) => {
        const token = jwt.sign( { userId }, process.env.JWT_SECRET, { expiresIn: '2d'})
        res.cookie('token',token, {
            httpOnly : true,
            maxAge:  2 * 24 * 60 * 60 * 1000
        })
};
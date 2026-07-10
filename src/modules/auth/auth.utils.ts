import jwt from "jsonwebtoken";
import config from "../../config/config";

export const createJwtPayload = (user : any) => ({
    id : user.id,
    name : user.name,
    role : user.role,
    email: user.email,
})

export const generateAccessToken = (payload : object) => {
    return jwt.sign(payload, config.secret as string, {expiresIn: "1d"});
}

export const generateRefreshToken = (payload : object) => {
    return jwt.sign(payload, config.refreshSecret as string, {expiresIn : "10d"});
}

export const verifyAccessToken = (token : string) => {
    return jwt.verify(token, config.secret as string);
}

export const verifyRefreshToken = (token : string) => {
    return jwt.verify(token, config.refreshSecret as string);
}

import { validateUserToken } from '../utils/token.js'

export function authenticationMiddleware(req, res, next){
    const authHeader = req.headers['authorization']

    if(!authHeader){
        return next()
    }

    if(!authHeader.startsWith('Bearer')){
        return res.status(400).json({message:`authentication Header must starts with Bearer`})
    }

    const token = authHeader.split(' ')[1]
    const payload = validateUserToken(token)
    req.user=payload
    next()
}

export function ensureAuthenticated(req, res, next){
    if(!req.user || !req.user.id){
        return res.status(400).json({message:`you must be logged in`})
    }
    next()
}
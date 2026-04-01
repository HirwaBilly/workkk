


export const adminProtect = (req, res, next) => {
    if(req.session.admin) {
        next();
    }else{
        res.status(401).json({
            success: false,
            message: "Admin Authorization required"
        })
    }
}

const requireAuth = (req, res, next) => {
    // Check whether the student is logged in
    if (!req.session || !req.session.user) {
        return res.status(401).json({
            message: "Please login to access this resource."
        });
    }

    // Student is authenticated
    req.user = req.session.user;

    next();
};

module.exports = requireAuth;

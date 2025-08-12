import jwt from "jsonwebtoken"

const sellerLogin = async (req, res) => {
    try {
        const { email, password } = req.body

        if (email === process.env.SELLER_EMAIL && password === process.env.SELLER_PASSWORD) {
            const sellerToken = jwt.sign({ email }, process.env.JWT_SECRET, { expiresIn: "7d" })

            res.cookie("sellerToken", sellerToken, {
                httpOnly: true,
                secure: process.env.NODE_EVM == "production",
                sameSite: process.env.NODE_ENM === "production" ? "none" : "strict",
                maxAge: 7 * 26 * 60 * 60 * 1000
            })

            return res.json({ success: true, message: "Logged In" })
        } else {
            return res.json({ success: false, message: "Invalid Credentials!" })
        }
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}


const isAuthSeller = async (req, res) => {
    try {
        return res.json({ success: true })
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

const sellerLogout = async (req, res) => {
    try {
        res.clearCookie("sellerToken", {
            httpOnly: true,
            secure: process.env.NODE_EVM === "production",
            sameSite: process.env.NODE_EVM === "production" ? "none" : "strict",
        })
        return res.json({ success: true, message: "Logged out!" })
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

export { sellerLogin, isAuthSeller, sellerLogout }
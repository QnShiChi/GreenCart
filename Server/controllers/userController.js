import User from "../models/User.js"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"

const register = async (req, res) => {
    try {
        const { name, email, password } = req.body

        if (!name || !email || !password) {
            return res.json({ success: false, message: "Missing detail" })
        }

        const existingUser = await User.findOne({ email })

        if (existingUser) {
            return res.json({ success: false, message: "User already exist" })
        }

        const hashedPassword = await bcrypt.hash(password, 10)

        const user = await User.create({ name, email, password: hashedPassword })

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" })

        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_EVM === "production",
            sameSite: process.env.NODE_EVM === "production" ? "none" : "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000
        })

        return res.json({ success: true, message: { email: user.email, name: user.name } })

    } catch (error) {
        console.log(error.message)
        return res.json({ success: false, message: error.message })
    }
}

const login = async (req, res) => {
    try {
        const { email, password } = req.body

        if (!email || !password) {
            return res.json({ success: false, message: "Email and password are required!!!" })
        }

        const user = await User.findOne({ email })

        if (!user) {
            return res.json({ success: false, message: "Email or password is incorrect!!!" })
        }

        const isMatch = await bcrypt.compare(password, user.password)

        if (!isMatch) {
            return res.json({ success: false, message: "Email or password is incorrect!!!" })
        }

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" })

        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_EVM === "production",
            sameSite: process.env.NODE_EVM === "production" ? "none" : "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000
        })

        return res.json({ success: true, message: { email: user.email, name: user.name } })
    } catch (error) {
        console.log(error)
        return res.json({ success: false, message: error.message })
    }
}

const isAuth = async (req, res) => {
    try {
        const { userId } = req.body
        const user = await User.findById(userId).select("-password")
        return res.json({ success: true, user })
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

const logout = async (req, res) => {
    try {
        res.clearCookie("token", {
            httpOnly: true,
            secure: process.env.NODE_EVM === "production",
            sameSite: process.env.NODE_EVM === "production" ? "none" : "strict"
        })
        return res.json({ success: true, message: "Logged out!" })
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

export { register, login, isAuth, logout }
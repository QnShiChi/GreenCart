import { v2 as cloudinary } from "cloudinary"
import Product from "../models/Product.js"

// api/product/add
const addProduct = async (req, res) => {
    try {
        const productData = JSON.parse(req.body.productData)

        const images = req.files

        const imagesUrl = await Promise.all(
            images.map(async (item) => {
                let result = await cloudinary.uploader.upload(item.path, { resource_type: "image" })
                return result.secure_url
            })
        )

        console.log(productData);

        await Product.create({ ...productData, image: imagesUrl })

        res.json({ success: true, message: "Product added" })
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// api/product/list
const productList = async (req, res) => {
    try {
        const products = await Product.find({})
        res.json({ success: true, products })
    } catch (error) {
        console.log(error.message)
        res.json({ success: false, message: error.message })
    }
}

// api/product/:productId
const productById = async (req, res) => {
    try {
        const { id } = req.body

        const product = await Product.findById(id)

        res.json({ success: true, product })
    } catch (error) {
        console.log(error.message);
        console.log({ success: false, message: error.message })
    }
}

// api/product/stock
const changeStock = async (req, res) => {
    try {
        const { id, inStock } = req.body
        await Product.findByIdAndUpdate(id, { inStock })
        res.json({ success: true, message: "Stock updated" })
    } catch (error) {
        console.log(error.message)
        res.json({ success: false, message: error.message })
    }
}

export { addProduct, productList, productById, changeStock }
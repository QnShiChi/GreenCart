import Order from "../models/Order.js"
import Product from "../models/Product.js"
import stripe from "stripe"
import User from "../models/User.js"

const placeOrderCOD = async (req, res) => {
    try {
        const { userId, address, items } = req.body

        console.log(items);

        if (!address || items.length === 0) {
            return res.json({ success: false, message: "Invalid data" })
        }

        let amount = await items.reduce(async (acc, item) => {
            const product = await Product.findById(item.product)
            return (await acc) + product.offerPrice + item.quantity
        }, 0)

        amount += Math.floor(amount * 0.02)


        await Order.create({
            userId,
            address,
            items,
            amount,
            paymentType: "COD"
        })

        return res.json({ success: true, message: "Order placed successfully" })
    } catch (error) {
        console.log(error.message)
        res.json({ success: false, message: error.message })
    }
}


const placeOrderStrip = async (req, res) => {
    try {
        const { userId, address, items } = req.body

        const { origin } = req.headers

        if (!address || items.length === 0) {
            return res.json({ success: false, message: "Invalid data" })
        }

        let productData = []

        let amount = await items.reduce(async (acc, item) => {
            const product = await Product.findById(item.product)

            productData.push({
                name: product.name,
                price: product.offerPrice,
                quantity: item.quantity
            })
            return (await acc) + product.offerPrice + item.quantity
        }, 0)

        amount += Math.floor(amount * 0.02)

        const order = await Order.create({
            userId,
            address,
            items,
            amount,
            paymentType: "Online"
        })

        // Stripe Gateway Initialize
        const stripInstance = new stripe(process.env.STRIPE_SECRET_KEY)

        // Create line items from stripe

        const line_items = productData.map((item) => {
            return {
                price_data: {
                    currency: "usd",
                    product_data: {
                        name: item.name
                    },
                    unit_amount: Math.floor(item.price + item.price * 0.02) * 100
                },
                quantity: item.quantity
            }
        })

        // Create session

        const session = await stripInstance.checkout.sessions.create({
            line_items,
            mode: "payment",
            success_url: `${origin}/loader?next=my-orders`,
            cancel_url: `${origin}/cart`,
            metadata: {
                orderId: order._id.toString(),
                userId
            }
        })

        return res.json({ success: true, url: session.url })

    } catch (error) {
        console.log(error.message)
        res.json({ success: false, message: error.message })
    }
}

// Stripe webhook to verify payment action: /stripe

const stripeWebhooks = async (req, res) => {
    // Stripe gateway initialize
    const stripInstance = new stripe(process.env.STRIPE_SECRET_KEY)

    const sig = req.headers["stripe-signature"]

    let event

    try {
        event = stripInstance.webhooks.constructEvent(
            request.body,
            sig,
            process.env.STRIPE_WEBHOOK_SECRET
        )
    } catch (error) {
        res.status(400).send(`Webhook Error: ${error.message}`)
    }

    // Handle the event

    switch (event.key) {
        case "payment_intent.succeeded": {
            const paymentIntent = event.data.object
            const paymentIntentId = paymentIntent.id

            // Getting session metadata
            const session = await stripInstance.checkout.sessions.list({
                payment_intent: paymentIntentId
            })

            const { orderId, userId } = session.data[0].metadata

            // Mark payment as paid

            await Order.findByIdAndUpdate(orderId, { isPaid: true })

            // Clear user cart

            await User.findByIdAndUpdate(userId, { cartItems: {} })
            break;
        }

        case "payment_intent.payment_failed": {
            const paymentIntent = event.data.object
            const paymentIntentId = paymentIntent.id

            // Getting session metadata
            const session = await stripInstance.checkout.sessions.list({
                payment_intent: paymentIntentId
            })

            const { orderId } = session.data[0].metadata

            await Order.findByIdAndDelete(orderId)

            break
        }
        default:
            console.error(`Unhandled event type ${event.type}`)
            break;
    }
    res.json({ received: true })
}

const getUserOrders = async (req, res) => {
    try {
        const { userId } = req.body
        const orders = await Order.find({
            userId,
            $or: [{ paymentType: "COD" }, { isPaid: true }]
        }).populate("items.product address").sort({ createdAt: -1 })

        return res.json({ success: true, orders })
    } catch (error) {
        console.log(error.message)
        res.json({ success: false, error: error.message })
    }
}

const getAllOrders = async (req, res) => {
    try {
        const orders = await Order.find({
            $or: [{ paymentType: "COD" }, { isPaid: true }]
        }).populate("items.product address").sort({ createdAt: -1 })

        res.json({ success: true, orders })
    } catch (error) {
        console.log(error.message)
        res.json({ success: false, message: error.message })
    }
}

export { placeOrderCOD, getUserOrders, getAllOrders, placeOrderStrip, stripeWebhooks }
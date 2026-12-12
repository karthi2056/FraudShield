
const validateTransaction = (req, res, next) => {
    const allowedFields = [
        'customerName',
        'amount',
        'location',
        'transactionType'
    ];

    const cleanData = {};

    for (const field of allowedFields) {
        if (req.body[field] !== undefined) {
            cleanData[field] = req.body[field];
        }
    }

    const { customerName, amount, location, transactionType } = cleanData;

    if (
        typeof customerName !== 'string' ||
        !customerName.trim() ||
        typeof location !== 'string' ||
        !location.trim() ||
        typeof transactionType !== 'string' ||
        !transactionType.trim() ||
        amount === undefined ||
        amount === null ||
        amount === '' ||
        !Number.isFinite(Number(amount)) ||
        Number(amount) <= 0
    ) {
        return res.status(400).json({
            message: 'Please enter valid transaction details'
        });
    }

    cleanData.customerName = customerName.trim();
    cleanData.location = location.trim();
    cleanData.transactionType = transactionType.trim();
    cleanData.amount = Number(amount);

    req.body = cleanData;
    next();
};

module.exports = validateTransaction;

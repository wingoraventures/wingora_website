// Scripted sample conversations. Each choice fills in the lead record the sales team would see.
// `record` fields are [label, value]; `work` is what the assistant does behind the scenes.

export const chatFlows = [
    {
        id: "property",
        label: "Builder",
        business: "Sample builder, Kochi",
        steps: [
            {
                bot: "Hi! Thanks for messaging. What are you looking for?",
                choices: [
                    { say: "A 3BHK flat in Kakkanad", record: ["Looking for", "3BHK, Kakkanad"], work: "Searched available units" },
                    { say: "A villa near Aluva", record: ["Looking for", "Villa, Aluva"], work: "Searched available units" },
                ],
            },
            {
                bot: "We have a few that fit. What budget should I stay within?",
                choices: [
                    { say: "Up to 90 lakh", record: ["Budget", "Up to ₹90 lakh"], work: "Filtered by budget" },
                    { say: "Around 1.5 crore", record: ["Budget", "About ₹1.5 crore"], work: "Filtered by budget" },
                ],
            },
            {
                bot: "Got it. I'll send the floor plans here. When would you like to visit?",
                choices: [
                    { say: "Saturday morning", record: ["Site visit", "Saturday, 10:30 am"], work: "Booked the visit in the calendar" },
                    { say: "I'd rather get a call first", record: ["Next step", "Call back today"], work: "Created a call task" },
                ],
            },
        ],
        end: "Done. Priya from our sales team has your details, so you won't need to repeat anything.",
        handoff: "Sent to Priya in sales",
    },
    {
        id: "clinic",
        label: "Clinic",
        business: "Sample dental clinic",
        steps: [
            {
                bot: "Hello! How can we help you today?",
                choices: [
                    { say: "I have a toothache", record: ["Reason", "Toothache"], work: "Marked as urgent" },
                    { say: "I want a cleaning", record: ["Reason", "Cleaning"], work: "Checked the cleaning schedule" },
                ],
            },
            {
                bot: "We can see you soon. Which time suits you?",
                choices: [
                    { say: "Today evening", record: ["Appointment", "Today, 6:15 pm"], work: "Held the 6:15 pm slot" },
                    { say: "Tomorrow morning", record: ["Appointment", "Tomorrow, 9:30 am"], work: "Held the 9:30 am slot" },
                ],
            },
            {
                bot: "That slot is yours. Have you visited us before?",
                choices: [
                    { say: "Yes, last year", record: ["Patient", "Returning"], work: "Matched the patient record" },
                    { say: "No, first time", record: ["Patient", "New"], work: "Created a patient record" },
                ],
            },
        ],
        end: "You're booked. We'll send a reminder two hours before. Reply here if you need to change it.",
        handoff: "Added to the front desk list",
    },
    {
        id: "shop",
        label: "Shop",
        business: "Sample supermarket",
        steps: [
            {
                bot: "Hi! Order here or ask about anything in the shop.",
                choices: [
                    { say: "Is the 5 kg basmati in stock?", record: ["Asked for", "Basmati rice 5 kg"], work: "Checked live stock" },
                    { say: "Repeat my last order", record: ["Order", "Same as last time, 8 items"], work: "Found the last order" },
                ],
            },
            {
                bot: "Yes, everything is available. Delivery or pickup?",
                choices: [
                    { say: "Home delivery", record: ["Delivery", "Home, 5 to 7 pm"], work: "Added to the 5 pm route" },
                    { say: "I'll pick it up", record: ["Pickup", "Ready in 30 minutes"], work: "Sent a packing slip" },
                ],
            },
            {
                bot: "How would you like to pay?",
                choices: [
                    { say: "UPI", record: ["Payment", "UPI link sent"], work: "Created a payment link" },
                    { say: "Cash", record: ["Payment", "Cash"], work: "Marked as cash" },
                ],
            },
        ],
        end: "Order placed. I'll message you when it's on the way or ready.",
        handoff: "Order sent to the packing desk",
    },
];

import nodemailer from 'nodemailer'

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
})

export const sendBookingEmail = async ({ to, fromName, movieTitle, showDateTime, seats }) => {
  if (!to) return
  const subject = 'Your MovieHouse booking is confirmed'
  const formattedDate = new Date(showDateTime).toLocaleString()
  const seatsText = Array.isArray(seats) ? seats.join(', ') : ''
  const html = `
    <p>Hi,</p>
    <p>Your booking is confirmed for <strong>${movieTitle || 'your movie'}</strong>.</p>
    <p><strong>Show time:</strong> ${formattedDate}</p>
    <p><strong>Seats:</strong> ${seatsText}</p>
    <p>Don’t forget to come enjoy the show!</p>
    <p>– ${fromName || 'MovieHouse'}</p>
  `

  await transporter.sendMail({
    from: `${fromName || 'MovieHouse'} <${process.env.SMTP_USER}>`,
    to,
    subject,
    html,
  })
}

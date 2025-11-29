const nodemailer = require('nodemailer');

// Create transporter
const createTransporter = () => {
    return nodemailer.createTransport({
        service: process.env.EMAIL_SERVICE || 'gmail',
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASSWORD
        }
    });
};

// Send appointment confirmation email
const sendAppointmentConfirmation = async (patientEmail, patientName, doctorName, appointmentDetails) => {
    try {
        const transporter = createTransporter();

        const mailOptions = {
            from: `"MediConnect" <${process.env.EMAIL_USER}>`,
            to: patientEmail,
            subject: 'Appointment Confirmed - MediConnect',
            html: `
                <!DOCTYPE html>
                <html>
                <head>
                    <style>
                        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                        .header { background: #5c87f2; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
                        .content { background: #f8fafc; padding: 30px; border-radius: 0 0 8px 8px; }
                        .details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
                        .detail-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #e2e8f0; }
                        .detail-label { font-weight: bold; color: #64748b; }
                        .button { background: #22c55e; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; margin: 20px 0; }
                        .footer { text-align: center; color: #94a3b8; font-size: 12px; margin-top: 20px; }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <h1>🏥 MediConnect</h1>
                            <p>Your Appointment is Confirmed!</p>
                        </div>
                        <div class="content">
                            <h2>Hello ${patientName},</h2>
                            <p>Great news! Your appointment with <strong>Dr. ${doctorName}</strong> has been confirmed.</p>
                            
                            <div class="details">
                                <h3>Appointment Details</h3>
                                <div class="detail-row">
                                    <span class="detail-label">Doctor:</span>
                                    <span>Dr. ${doctorName}</span>
                                </div>
                                <div class="detail-row">
                                    <span class="detail-label">Date:</span>
                                    <span>${appointmentDetails.date}</span>
                                </div>
                                <div class="detail-row">
                                    <span class="detail-label">Time:</span>
                                    <span>${appointmentDetails.time}</span>
                                </div>
                                <div class="detail-row">
                                    <span class="detail-label">Status:</span>
                                    <span style="color: #22c55e; font-weight: bold;">✓ Confirmed</span>
                                </div>
                            </div>
                            
                            <p><strong>What to bring:</strong></p>
                            <ul>
                                <li>Valid ID proof</li>
                                <li>Previous medical records (if any)</li>
                                <li>List of current medications</li>
                            </ul>
                            
                            <p>If you need to reschedule or cancel, please contact us at least 24 hours in advance.</p>
                            
                            <center>
                                <a href="http://localhost:5173/appointments" class="button">View My Appointments</a>
                            </center>
                        </div>
                        <div class="footer">
                            <p>© 2025 MediConnect. All rights reserved.</p>
                            <p>This is an automated email. Please do not reply.</p>
                        </div>
                    </div>
                </body>
                </html>
            `
        };

        const info = await transporter.sendMail(mailOptions);
        console.log('✅ Email sent successfully:', info.messageId);
        return { success: true, messageId: info.messageId };
    } catch (error) {
        console.error('❌ Error sending email:', error);
        return { success: false, error: error.message };
    }
};

// Send new appointment notification email to doctor
const sendDoctorNotificationEmail = async (doctorEmail, doctorName, patientName, appointmentDetails) => {
    try {
        const transporter = createTransporter();

        const mailOptions = {
            from: `"MediConnect" <${process.env.EMAIL_USER}>`,
            to: doctorEmail,
            subject: 'New Appointment Request - MediConnect',
            html: `
                <!DOCTYPE html>
                <html>
                <head>
                    <style>
                        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                        .header { background: #5c87f2; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
                        .content { background: #f8fafc; padding: 30px; border-radius: 0 0 8px 8px; }
                        .details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
                        .button { background: #5c87f2; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; margin: 20px 0; }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <h1>🏥 MediConnect</h1>
                            <p>New Appointment Request</p>
                        </div>
                        <div class="content">
                            <h2>Hello Dr. ${doctorName},</h2>
                            <p>You have a new appointment request from <strong>${patientName}</strong>.</p>
                            
                            <div class="details">
                                <h3>Appointment Details</h3>
                                <p><strong>Patient:</strong> ${patientName}</p>
                                <p><strong>Date:</strong> ${appointmentDetails.date}</p>
                                <p><strong>Time:</strong> ${appointmentDetails.time}</p>
                            </div>
                            
                            <p>Please review and accept/reject this appointment in your dashboard.</p>
                            
                            <center>
                                <a href="http://localhost:5173/doctor-dashboard" class="button">View Dashboard</a>
                            </center>
                        </div>
                    </div>
                </body>
                </html>
            `
        };

        await transporter.sendMail(mailOptions);
        console.log('✅ Doctor notification email sent');
    } catch (error) {
        console.error('❌ Error sending doctor notification:', error);
    }
};

module.exports = {
    sendAppointmentConfirmation,
    sendDoctorNotificationEmail
};

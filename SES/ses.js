const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });
const {
  SESClient,
  SendTemplatedEmailCommand,
  CreateTemplateCommand,
  DeleteTemplateCommand,
} = require("@aws-sdk/client-ses");

// const sesClient = new SESClient({ region: process.env.AWSREGION });

const sesClient = new SESClient({
  region: process.env.AWSREGION,
  credentials: {
    accessKeyId: process.env.AWSACCESSKEYID,
    secretAccessKey: process.env.AWSSECRETACCESSKEY,
  },
});

const createTemplate = async (templateName, subject, htmlContent) => {
  const params = {
    Template: {
      TemplateName: templateName,
      SubjectPart: subject,
      HtmlPart: htmlContent,
    },
  };

  try {
    const data = await sesClient.send(new CreateTemplateCommand(params));
    console.log("Template created successfully", data);
  } catch (error) {
    console.error("Error creating template", error);
  }
};

// code for deleting existing tmeplate in ses

const deleteTemplate = async (templateName) => {
  const params = {
    TemplateName: templateName, // Name of the template you want to delete
  };

  try {
    const data = await sesClient.send(new DeleteTemplateCommand(params));
    console.log("Template deleted successfully", data);
  } catch (error) {
    console.error("Error deleting template", error);
  }
};

// Function to send an email using the template
const sendTemplatedEmail = async (
  destinationAddresses,
  templateName,
  templateData
) => {
  const params = {
    Source: process.env.VERIFIEDEMAIL, // Source email address
    Destination: {
      ToAddresses: destinationAddresses, // Recipient email addresses
    },
    Template: templateName, // Template name
    TemplateData: JSON.stringify(templateData), // Data to replace placeholders in the template
  };

  try {
    const data = await sesClient.send(new SendTemplatedEmailCommand(params));
    console.log("Email sent successfully", data);
  } catch (error) {
    console.error("Error sending email", error);
  }
};

module.exports = { createTemplate, sendTemplatedEmail, deleteTemplate };

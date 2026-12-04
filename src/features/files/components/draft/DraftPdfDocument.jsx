import { Document, Page, Text, View, StyleSheet, pdf } from "@react-pdf/renderer";
const styles = StyleSheet.create({
  page: { padding: 48, fontSize: 11, fontFamily: "Helvetica", lineHeight: 1.55 },
  heading: { fontSize: 13, fontFamily: "Helvetica-Bold", marginBottom: 22, textDecoration: "underline" },
  body: { fontSize: 11 },
  footer: { marginTop: 24, fontSize: 9, color: "#6b7280" }
});
/** Safe HTML -> readable text. Rich formatting can later use an HTML-to-PDF backend. */
function htmlToText(html) {
  const doc = new DOMParser().parseFromString(html, "text/html");
  doc.querySelectorAll("script,style,iframe,object,embed").forEach(node => node.remove());
  doc.querySelectorAll("br").forEach(node => node.replaceWith("\n"));
  doc.querySelectorAll("p,div,li,h1,h2,h3,tr").forEach(node => node.append("\n"));
  return (doc.body.textContent ?? "").replace(/\n{3,}/g, "\n\n").trim();
}
export async function createDraftPdf(version) {
  const document = <Document title={version.details.subject} author={version.createdBy}>
    <Page size="A4" style={styles.page}>
      <View><Text style={styles.heading}>Subject: {version.details.subject}</Text></View>
      <Text style={styles.body}>{htmlToText(version.bodyHtml)}</Text>
      <Text style={styles.footer}>Draft Version {version.number}</Text>
    </Page>
  </Document>;
  return pdf(document).toBlob();
}

import type { Metadata } from "next";
import PageHeader from "@/components/ui/PageHeader";

export const metadata: Metadata = { title: "Privacy Policy", description: "Study Universe ki Privacy Policy: aapka data kaise surakshit rakha jata hai aur kaise use hota hai." };

export default function PrivacyPage() {
  return (
    <>
      <PageHeader title="🔒 Privacy Policy" subtitle="हम आपका डेटा कैसे संभालते हैं।" />
      <section className="glass prose-hi">
        <h3>हम कौन-सी जानकारी लेते हैं</h3>
        <ul>
          <li>Guest Account: बिना नाम/Email के एक अनजान ID, जो आपके Browser में बनती है और आपका Progress सँभालती है।</li>
          <li>Site इस्तेमाल करते समय: पूरे किए Tasks, Test के उत्तर, Score और Bookmarks।</li>
        </ul>
        <h3>जानकारी का उपयोग</h3>
        <p>केवल आपका Account चलाने, Progress दिखाने और Site बेहतर बनाने के लिए। हम आपका डेटा बेचते नहीं हैं।</p>
        <h3>सुरक्षा</h3>
        <p>आपका निजी डेटा दूसरे Users को नहीं दिखता। हमारे पास आपका Password या Email नहीं होता (Admin को छोड़कर, जो Google से Login करता है)।</p>
        <h3>आपके अधिकार</h3>
        <p>आप Profile → Settings से अपना डेटा Download कर सकते हैं और अपना Guest डेटा हटा सकते हैं।</p>
        <p className="text-[12px] text-[color:var(--mute)]">
          नोट: Site चालू करने से पहले इस Policy को अपनी असली स्थिति के अनुसार जाँच/बदल लें।
        </p>
      </section>
    </>
  );
}

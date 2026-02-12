import Header from "@/components/display/Header";
import DisplayContent from "@/components/display/DisplayContent";
import Footer from "@/components/display/Footer";

export default function DisplayPage() {
  return (
    <main className="flex flex-col h-screen w-full overflow-hidden bg-[#ECEFF1]">
      <Header />
      <DisplayContent />
      <Footer />
    </main>
  );
}

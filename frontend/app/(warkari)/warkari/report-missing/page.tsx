"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useCreateMissingReport } from "../../../../hooks/useMissingPersons";
import { Button } from "../../../../components/ui/button";
import { Dialog } from "../../../../components/ui/dialog";
import { Card, CardContent } from "../../../../components/ui/card";
import { ArrowLeft, UserRoundSearch, ShieldCheck, AlertCircle } from "lucide-react";

export default function WarkariReportMissingPage() {
  // Form states
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState<"Male" | "Female" | "Other">("Male");
  const [clothing, setClothing] = useState("");
  const [lastSeenLocation, setLastSeenLocation] = useState("");
  const [lastSeenTime, setLastSeenTime] = useState("");
  const [description, setDescription] = useState("");
  const [contactNo, setContactNo] = useState("");
  const [contactPerson, setContactPerson] = useState("");

  // Modal / status states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successDialogOpen, setSuccessDialogOpen] = useState(false);
  const [ticketId, setTicketId] = useState("");
  const [error, setError] = useState("");

  const createReportMutation = useCreateMissingReport();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Simple validations
    if (!name.trim()) return setError("कृपया नाव प्रविष्ट करा (Please enter name)");
    if (!age || isNaN(Number(age))) return setError("कृपया वय प्रविष्ट करा (Please enter age)");
    if (!lastSeenLocation.trim()) return setError("कृपया शेवटचे पाहिलेले ठिकाण प्रविष्ट करा (Please enter last seen location)");
    if (!contactNo.trim()) return setError("कृपया संपर्क नंबर प्रविष्ट करा (Please enter contact number)");
    if (!contactPerson.trim()) return setError("कृपया आणीबाणीच्या व्यक्तीचे नाव प्रविष्ट करा (Please enter emergency contact person)");

    setIsSubmitting(true);
    try {
      const response = await createReportMutation.mutateAsync({
        data: {
          name: name.trim(),
          age: Number(age),
          gender,
          clothing: clothing.trim() || undefined,
          last_seen: lastSeenLocation.trim(),
          last_seen_time: lastSeenTime.trim() || undefined,
          description: description.trim() || undefined,
          phone_number: contactNo.trim(),
          contact_person: contactPerson.trim(),
        },
        source: "PWA",
      });

      // Response id maps to ticket_id format (e.g. WR-XXXXX) from mapper
      setTicketId(response.id);
      
      // Open dialog
      setSuccessDialogOpen(true);

      // Reset form
      setName("");
      setAge("");
      setGender("Male");
      setClothing("");
      setLastSeenLocation("");
      setLastSeenTime("");
      setDescription("");
      setContactNo("");
      setContactPerson("");
    } catch (err: any) {
      setError(err?.response?.data?.detail || "डेटा सबमिट करताना त्रुटी आली. कृपया पुन्हा प्रयत्न करा.");
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Back Header */}
      <div className="flex items-center gap-3">
        <Link href="/warkari">
          <Button variant="ghost" size="icon" className="h-9 w-9 rounded-full hover:bg-orange-50 text-secondary">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h3 className="text-lg font-black text-secondary dark:text-white leading-none">हरवलेले व्यक्ती नोंदणी</h3>
          <p className="text-[10px] text-muted-foreground font-semibold mt-1">Report Missing Person</p>
        </div>
      </div>

      {/* Form Card */}
      <Card className="border border-zinc-200 shadow-md rounded-3xl overflow-hidden">
        <div className="bg-orange-500/10 border-b border-orange-100 p-5 flex items-center gap-3">
          <div className="p-2.5 bg-orange-100 dark:bg-orange-950/20 text-primary rounded-xl">
            <UserRoundSearch className="h-5 w-5" />
          </div>
          <div>
            <h4 className="font-extrabold text-secondary dark:text-orange-500 text-xs">
              व्यक्ती हरवल्याची माहिती फॉर्म / Missing Report Form
            </h4>
            <p className="text-[9px] text-muted-foreground mt-0.5">
              Fill details to coordinate with control rooms and search operations.
            </p>
          </div>
        </div>
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            
            {/* Input 1: Name */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-500">
                १. हरवलेल्या व्यक्तीचे नाव / Name *
              </label>
              <input
                type="text"
                placeholder="पहिले नाव आणि आडनाव (e.g. Dnyaneshwar Joshi)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={isSubmitting}
                className="w-full px-4 py-3 rounded-xl border border-zinc-200 bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
              />
            </div>

            {/* Grid for Age & Gender */}
            <div className="grid grid-cols-2 gap-4">
              {/* Input 2: Age */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-500">
                  २. वय / Age *
                </label>
                <input
                  type="number"
                  placeholder="उदा. ५८ (Age)"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  disabled={isSubmitting}
                  className="w-full px-4 py-3 rounded-xl border border-zinc-200 bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                />
              </div>

              {/* Input 3: Gender */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-500">
                  ३. लिंग / Gender
                </label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value as "Male" | "Female" | "Other")}
                  disabled={isSubmitting}
                  className="w-full px-4 py-3 rounded-xl border border-zinc-200 bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                >
                  <option value="Male">पुरुष / Male</option>
                  <option value="Female">महिला / Female</option>
                  <option value="Other">इतर / Other</option>
                </select>
              </div>
            </div>

            {/* Input 4: Clothing Description */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-500">
                ४. कपड्यांचे वर्णन / Clothing *
              </label>
              <input
                type="text"
                placeholder="उदा. पांढरा कुर्ता-धोती, टोपी (Nehru Shirt, Gandhi Topi)"
                value={clothing}
                onChange={(e) => setClothing(e.target.value)}
                disabled={isSubmitting}
                className="w-full px-4 py-3 rounded-xl border border-zinc-200 bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
              />
            </div>

            {/* Input 5: Last Seen Location */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-500">
                ५. शेवटचे पाहिलेले ठिकाण / Last Seen Location *
              </label>
              <input
                type="text"
                placeholder="उदा. हडपसर पालखी तळ (Hadapsar Palkhi Stand)"
                value={lastSeenLocation}
                onChange={(e) => setLastSeenLocation(e.target.value)}
                disabled={isSubmitting}
                className="w-full px-4 py-3 rounded-xl border border-zinc-200 bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
              />
            </div>

            {/* Input 6: Last Seen Time */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-500">
                ६. शेवटची वेळ / Last Seen Time (Optional)
              </label>
              <input
                type="text"
                placeholder="उदा. सकाळी १०:०० वाजता (e.g. morning 10:00 AM)"
                value={lastSeenTime}
                onChange={(e) => setLastSeenTime(e.target.value)}
                disabled={isSubmitting}
                className="w-full px-4 py-3 rounded-xl border border-zinc-200 bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
              />
            </div>

            {/* Input 7: Detailed Description */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-500">
                ७. विशेष वर्णन / Description
              </label>
              <textarea
                placeholder="उदा. बोलताना अडखळणे, चष्मा घातलेला आहे (e.g., speaks village Marathi dialect, carries walking stick)"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={isSubmitting}
                className="w-full px-4 py-3 rounded-xl border border-zinc-200 bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
              />
            </div>

            <div className="border-t pt-4 space-y-4">
              <h5 className="text-[11px] font-extrabold uppercase tracking-wide text-zinc-400">
                आपली संपर्क माहिती / Your Contacts
              </h5>
              
              {/* Input 8: Contact Phone */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-500">
                  ८. आपला संपर्क नंबर / Contact Number *
                </label>
                <input
                  type="text"
                  placeholder="१० अंकी मोबाईल नंबर (Contact Phone)"
                  value={contactNo}
                  onChange={(e) => setContactNo(e.target.value)}
                  disabled={isSubmitting}
                  className="w-full px-4 py-3 rounded-xl border border-zinc-200 bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                />
              </div>

              {/* Input 9: Emergency Contact Person */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-500">
                  ९. आपले हरवलेल्या व्यक्तीशी नाते / Emergency Relation *
                </label>
                <input
                  type="text"
                  placeholder="उदा. भाऊ / मुलगा आणि आपले नाव (Relation and your Name)"
                  value={contactPerson}
                  onChange={(e) => setContactPerson(e.target.value)}
                  disabled={isSubmitting}
                  className="w-full px-4 py-3 rounded-xl border border-zinc-200 bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                />
              </div>
            </div>

            {error && (
              <div className="flex gap-2 p-3 bg-red-50 text-red-650 rounded-xl text-xs font-bold border border-red-100">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 text-sm font-extrabold rounded-2xl shadow-lg bg-primary hover:bg-primary/95 text-white flex items-center justify-center gap-2 active:scale-98 transition-all"
            >
              {isSubmitting ? (
                <span className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              ) : (
                <span>नोंदणी करा / Submit Report</span>
              )}
            </Button>

          </form>
        </CardContent>
      </Card>

      {/* Success Dialog Modal */}
      <Dialog
        isOpen={successDialogOpen}
        onClose={() => setSuccessDialogOpen(false)}
        title="नोंदणी यशस्वी (Report Created)"
      >
        <div className="flex flex-col items-center justify-center text-center p-4 gap-4 select-none">
          <div className="h-16 w-16 bg-emerald-100 text-emerald-500 rounded-full flex items-center justify-center animate-bounce shadow-inner">
            <ShieldCheck className="h-9 w-9" />
          </div>
          <div>
            <h4 className="font-extrabold text-secondary text-base">माहिती नोंदवण्यात आली आहे!</h4>
            <p className="text-xs text-zinc-500 mt-2 leading-relaxed">
              Your missing report has been broadcasted to all active control rooms and pilgrim support teams.
            </p>
          </div>
          {/* Feature 5: Styled Official Ticket Card */}
          <div className="w-full bg-zinc-900 border border-orange-500/30 p-4 rounded-2xl text-left space-y-3 shadow-xl">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
              <div>
                <p className="text-[9px] font-bold text-orange-400 uppercase tracking-widest">तक्रार तिकीट / Ticket ID</p>
                <h3 className="text-xl font-black text-white font-mono tracking-widest mt-0.5">
                  🎫 {ticketId}
                </h3>
              </div>
              <span className="bg-amber-500/20 text-amber-300 font-extrabold text-[10px] px-2 py-0.5 rounded border border-amber-500/30">
                STATUS: OPEN
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div>
                <span className="text-zinc-500 font-bold block text-[9px] uppercase">Reported At</span>
                <span className="text-zinc-200 font-mono font-bold">
                  {new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                </span>
              </div>
              <div>
                <span className="text-zinc-500 font-bold block text-[9px] uppercase">Assigned Unit</span>
                <span className="text-zinc-200 font-semibold">PMC Control Room</span>
              </div>
            </div>

            <div className="text-[10px] text-zinc-400 pt-1 border-t border-zinc-800 flex justify-between">
              <span>Channel: Voice/PWA Gateway</span>
              <span className="text-emerald-400 font-bold">Broadcasted Live</span>
            </div>
          </div>

          <Button
            onClick={() => setSuccessDialogOpen(false)}
            className="w-full mt-2 py-3.5 bg-gradient-to-r from-orange-600 to-amber-600 hover:brightness-110 text-white font-bold rounded-xl shadow-lg"
          >
            पूर्ण झाले / OK
          </Button>
        </div>
      </Dialog>

    </div>
  );
}

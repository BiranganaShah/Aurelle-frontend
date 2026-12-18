import { useState } from "react";
import { useCreateSupport } from "../hook/api/useSupport";
import { useMyOrders } from "../hook/queries/useMyOrders";
import { formatShortDate, shortId } from "../utils/format";

const input = "mt-2 w-full border border-[#DDCCC0] bg-transparent px-4 py-3 text-sm outline-none focus:border-[#A8757B]";

interface Props {
    defaultName?: string;
    defaultEmail?: string;
}

// The same message form as Help & Support (same fields and rules, sends to the same support list).
const SupportForm = ({ defaultName = "", defaultEmail = "" }: Props) => {
    const { mutate: createSupport, isPending } = useCreateSupport();
    const { data: orders = [] } = useMyOrders(true, false);
    const [formData, setFormData] = useState({ name: defaultName, email: defaultEmail, subject: "", message: "", order_id: "" });

    const set = (key: keyof typeof formData) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
        setFormData((f) => ({ ...f, [key]: e.target.value }));

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        createSupport(formData, {
            onSuccess: () => setFormData((f) => ({ ...f, subject: "", message: "", order_id: "" })),
        });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-5 border border-[#E3D5CA] bg-[#FAF7F3] p-6 sm:p-8">
            <div>
                <label className="text-sm font-medium">Full Name</label>
                <input type="text" required minLength={2} value={formData.name} onChange={set("name")} placeholder="Enter your full name" className={input} />
            </div>
            <div>
                <label className="text-sm font-medium">Email Address</label>
                <input type="email" required value={formData.email} onChange={set("email")} placeholder="Enter your email" className={input} />
            </div>
            {orders.length > 0 && (
                <div>
                    <label className="text-sm font-medium">Related order (optional)</label>
                    <select value={formData.order_id} onChange={set("order_id")} className={input}>
                        <option value="">Not about a specific order</option>
                        {orders.map((o) => <option key={o._id} value={o._id}>{shortId(o._id)} · {formatShortDate(o.createdAt)}</option>)}
                    </select>
                </div>
            )}
            <div>
                <label className="text-sm font-medium">Subject</label>
                <input type="text" required minLength={3} maxLength={100} value={formData.subject} onChange={set("subject")} placeholder="What do you need help with?" className={input} />
            </div>
            <div>
                <label className="text-sm font-medium">Your Message</label>
                <textarea required minLength={10} maxLength={1000} rows={5} value={formData.message} onChange={set("message")} placeholder="Describe your question..." className={`${input} resize-none`} />
            </div>
            <button
                type="submit"
                disabled={isPending}
                className="w-full bg-[#171515] py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-[#A8757B] disabled:opacity-50"
            >
                {isPending ? "Sending..." : "Send Message"}
            </button>
        </form>
    );
};

export default SupportForm;
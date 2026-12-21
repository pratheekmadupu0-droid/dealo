"use client";

import React from "react";
import { motion } from "motion/react";
import { Handshake, CheckCircle2, Store, UserCheck } from "lucide-react";

/**
 * Signature Dealo Connect animation representing customer budget convergence
 * and verified retailer quotation agreement.
 */
export function HandshakeDealAnimation() {
  return (
    <div className="rounded-3xl border border-border bg-pure p-6 shadow-sm">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Customer Request */}
        <motion.div
          initial={{ x: -12, opacity: 0.7 }}
          whileInView={{ x: 0, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="flex items-center gap-3 rounded-2xl border border-border bg-ivory px-4 py-3 w-full sm:w-auto"
        >
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-navy text-pure">
            <UserCheck className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
              Buyer Request
            </p>
            <p className="text-xs font-bold text-navy">Target Budget + City/PIN</p>
          </div>
        </motion.div>

        {/* Converging Handshake */}
        <motion.div
          initial={{ scale: 0.9, opacity: 0.8 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45, delay: 0.15 }}
          className="flex items-center gap-2 rounded-full bg-violet px-4 py-2 text-pure shadow-md"
        >
          <Handshake className="h-4 w-4" />
          <span className="text-xs font-bold">Dealo Connect Agreement</span>
          <CheckCircle2 className="h-4 w-4 text-[#86EFAC]" />
        </motion.div>

        {/* Verified Retailer Quote */}
        <motion.div
          initial={{ x: 12, opacity: 0.7 }}
          whileInView={{ x: 0, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="flex items-center gap-3 rounded-2xl border border-savings/30 bg-savings/5 px-4 py-3 w-full sm:w-auto"
        >
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-savings text-pure">
            <Store className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-savings">
              Verified Retailer
            </p>
            <p className="text-xs font-bold text-navy">Custom Quote + Warranty</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

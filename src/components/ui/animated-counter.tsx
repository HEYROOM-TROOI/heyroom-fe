"use client";

import { useEffect, useState } from "react";
import { motion, useSpring, useTransform, type MotionValue } from "framer-motion";
import { cn } from "@/lib/utils";

interface CounterProps {
  start?: number;
  end: number;
  duration?: number;
  className?: string;
}

export function AnimatedCounter({ start = 0, end, duration = 2, className }: CounterProps) {
  const [value, setValue] = useState(start);

  useEffect(() => {
    const step = Math.max(1, Math.ceil((end - start) / ((duration * 1000) / 16)));
    const interval = setInterval(() => {
      setValue((prev) => {
        const next = prev + step;
        return next >= end ? end : next;
      });
    }, 16);
    return () => clearInterval(interval);
  }, [end, start, duration]);

  return (
    <div className={cn("flex overflow-hidden leading-none tabular-nums", className)}>
      {end >= 100000 && <Digit place={100000} value={value} />}
      {end >= 10000 && <Digit place={10000} value={value} />}
      {end >= 1000 && <Digit place={1000} value={value} />}
      {end >= 100 && <Digit place={100} value={value} />}
      {end >= 10 && <Digit place={10} value={value} />}
      <Digit place={1} value={value} />
    </div>
  );
}

function Digit({ place, value }: { place: number; value: number }) {
  const valueRoundedToPlace = Math.floor(value / place);
  const animatedValue = useSpring(valueRoundedToPlace, { stiffness: 200, damping: 20 });

  useEffect(() => {
    animatedValue.set(valueRoundedToPlace);
  }, [animatedValue, valueRoundedToPlace]);

  return (
    <div className="relative h-[1.2em] w-[1ch]">
      {[...Array(10)].map((_, i) => (
        <NumberSlot key={i} mv={animatedValue} number={i} />
      ))}
    </div>
  );
}

function NumberSlot({ mv, number }: { mv: MotionValue; number: number }) {
  const y = useTransform(mv, (latest) => {
    const placeValue = latest % 10;
    let offset = (10 + number - placeValue) % 10;
    if (offset > 5) offset -= 10;
    return offset * 100;
  });

  return (
    <motion.span
      style={{ y: useTransform(y, (v) => `${v}%`) }}
      className="absolute inset-0 flex items-center justify-center"
    >
      {number}
    </motion.span>
  );
}

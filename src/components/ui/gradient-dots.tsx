'use client';

import React, { useEffect } from 'react';
import { motion, useAnimationControls, useReducedMotion } from 'framer-motion';

type GradientDotsProps = React.ComponentProps<typeof motion.div> & {
	/** Dot size (default: 8) */
	dotSize?: number;
	/** Spacing between dots (default: 10) */
	spacing?: number;
	/** Animation duration (default: 30) */
	duration?: number;
	/** Color cycle duration (default: 6) */
	colorCycleDuration?: number;
	/** Background color (default: 'var(--background)') */
	backgroundColor?: string;
	/** Four colors for the moving gradient layers (default: red, yellow, green, blue) */
	colors?: [string, string, string, string];
	/** Rotate hues over time (default: true). Disable for a controlled brand palette. */
	hueCycle?: boolean;
	/** Pause the drift animation, e.g. when off-screen or when the host pauses motion (default: false) */
	paused?: boolean;
};

export function GradientDots({
	dotSize = 8,
	spacing = 10,
	duration = 30,
	colorCycleDuration = 6,
	backgroundColor = 'var(--background)',
	colors = ['#f00', '#ff0', '#0f0', '#00f'],
	hueCycle = true,
	paused = false,
	className,
	...props
}: GradientDotsProps) {
	const hexSpacing = spacing * 1.732; // Hexagonal spacing calculation
	const reduceMotion = useReducedMotion();
	const controls = useAnimationControls();
	const [first, second, third, fourth] = colors;
	const restPosition = `0px 0px, ${spacing / 2}px ${hexSpacing / 2}px, 0% 0%, 0% 0%, 0% 0%, 0% 0%`;
	const driftFrom = `0px 0px, ${spacing / 2}px ${hexSpacing / 2}px, 800% 400%, 1000% -400%, -1200% -600%, 400% ${hexSpacing}px`;

	useEffect(() => {
		if (reduceMotion) {
			controls.stop();
			controls.set({
				backgroundPosition: restPosition,
				...(hueCycle ? { filter: 'hue-rotate(0deg)' } : {}),
			});
			return;
		}
		if (paused) {
			controls.stop();
			return;
		}
		controls.start({
			backgroundPosition: [driftFrom, restPosition],
			...(hueCycle
				? { filter: ['hue-rotate(0deg)', 'hue-rotate(360deg)'] }
				: {}),
			transition: {
				backgroundPosition: {
					duration: duration,
					ease: 'linear',
					repeat: Number.POSITIVE_INFINITY,
				},
				...(hueCycle
					? {
							filter: {
								duration: colorCycleDuration,
								ease: 'linear',
								repeat: Number.POSITIVE_INFINITY,
							},
						}
					: {}),
			},
		});
	}, [
		controls,
		reduceMotion,
		paused,
		hueCycle,
		duration,
		colorCycleDuration,
		restPosition,
		driftFrom,
	]);

	return (
		<motion.div
			className={`absolute inset-0${className ? ` ${className}` : ''}`}
			style={{
				// Inline positioning keeps the component usable in this plain-CSS project without Tailwind.
				position: 'absolute',
				inset: 0,
				backgroundColor,
				backgroundImage: `
          radial-gradient(circle at 50% 50%, transparent 1.5px, ${backgroundColor} 0 ${dotSize}px, transparent ${dotSize}px),
          radial-gradient(circle at 50% 50%, transparent 1.5px, ${backgroundColor} 0 ${dotSize}px, transparent ${dotSize}px),
          radial-gradient(circle at 50% 50%, ${first}, transparent 60%),
          radial-gradient(circle at 50% 50%, ${second}, transparent 60%),
          radial-gradient(circle at 50% 50%, ${third}, transparent 60%),
          radial-gradient(ellipse at 50% 50%, ${fourth}, transparent 60%)
        `,
				backgroundSize: `
          ${spacing}px ${hexSpacing}px,
          ${spacing}px ${hexSpacing}px,
          200% 200%,
          200% 200%,
          200% 200%,
          200% ${hexSpacing}px
        `,
				backgroundPosition: `
          0px 0px, ${spacing / 2}px ${hexSpacing / 2}px,
          0% 0%,
          0% 0%,
          0% 0px
        `,
			}}
			animate={controls}
			{...props}
		/>
	);
}

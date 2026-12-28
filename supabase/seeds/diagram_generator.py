"""
GYAVU Scientific Diagram Generator & Signed Cloudinary Uploader
=============================================================
Generates 52 crisp, clean, textbook-grade scientific diagrams (PNG 1200x750 @ 150 DPI)
across Physics (14), Chemistry (13), Mathematics (12), and Biology (13) in the GYAVU
visual identity (Midnight Navy #011338, Modern Teal #00B79E, Crisp White #FFFFFF),
and uploads them along with GYAVU brand documentary assets to Cloudinary via signed API.

Reads CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET from Gyavu/.env.
NEVER hardcodes secrets.
"""

from __future__ import annotations

import hashlib
import os
import time
import uuid
from pathlib import Path
from typing import Callable, Dict, List, Tuple

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import matplotlib.patches as patches
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch, Circle, Arc, Polygon, Wedge
import numpy as np
import requests

# GYAVU Scientific Palette
NAVY = "#011338"
TEAL = "#00B79E"
TEAL_DARK = "#008573"
TEAL_SOFT = "#E6F7F4"
SLATE = "#475569"
GRID = "#E2E8F0"
AMBER = "#D97706"
CORAL = "#DC2626"
INDIGO = "#3730A3"
EMERALD = "#059669"
BG = "#FFFFFF"
CARD_BG = "#F8FAFC"

UUID_NS = uuid.UUID("6ba7b810-9dad-11d1-80b4-00c04fd430c8")


def deterministic_uuid(key: str) -> str:
    return str(uuid.uuid5(UUID_NS, f"gyavu:asset:{key}"))


def new_figure(title: str, subtitle: str, subject: str):
    fig, ax = plt.subplots(figsize=(8.0, 5.0), dpi=150)
    fig.patch.set_facecolor(BG)
    ax.set_facecolor(BG)
    # Top editorial header bar
    fig.text(0.04, 0.94, f"GYAVU  |  {subject.upper()}", fontsize=8.5, fontweight="bold",
             color=TEAL_DARK, family="DejaVu Sans")
    fig.text(0.04, 0.885, title, fontsize=13.5, fontweight="bold",
             color=NAVY, family="DejaVu Sans")
    fig.text(0.04, 0.84, subtitle, fontsize=9.0, color=SLATE, family="DejaVu Sans")
    # Hairline separator
    fig.lines.append(plt.Line2D([0.04, 0.96], [0.815, 0.815], transform=fig.transFigure,
                                color=GRID, linewidth=1.2))
    ax.set_position([0.08, 0.11, 0.86, 0.67])
    return fig, ax


def clean_axes(ax, show_grid: bool = True):
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    ax.spines["left"].set_color(NAVY)
    ax.spines["bottom"].set_color(NAVY)
    ax.tick_params(colors=SLATE, labelsize=8.5)
    if show_grid:
        ax.grid(True, linestyle="--", linewidth=0.6, color=GRID, alpha=0.9)


def schematic_axes(ax, xlim=(0, 10), ylim=(0, 6)):
    ax.set_xlim(*xlim)
    ax.set_ylim(*ylim)
    ax.axis("off")


def box(ax, x, y, w, h, label, fc=TEAL_SOFT, ec=TEAL, text_color=NAVY, fontsize=9, bold=True):
    p = FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0.08,rounding_size=0.14",
                       facecolor=fc, edgecolor=ec, linewidth=1.5, zorder=4)
    ax.add_patch(p)
    ax.text(x + w / 2, y + h / 2, label, ha="center", va="center",
            fontsize=fontsize, fontweight="bold" if bold else "normal", color=text_color, zorder=5)


def arrow(ax, p1, p2, color=NAVY, lw=1.6, rad=0.0, style="-|>"):
    a = FancyArrowPatch(p1, p2, arrowstyle=style, mutation_scale=13,
                        color=color, linewidth=lw,
                        connectionstyle=f"arc3,rad={rad}")
    ax.add_patch(a)


# =====================================================================
# PHYSICS DIAGRAMS (14)
# =====================================================================

def draw_phys_projectile(out: Path):
    fig, ax = new_figure("Projectile Motion Trajectory",
                         r"Parabolic path: $y = x\tan\theta - \frac{gx^2}{2u^2\cos^2\theta}$,  $R = \frac{u^2\sin 2\theta}{g}$,  $H = \frac{u^2\sin^2\theta}{2g}$",
                         "Physics")
    clean_axes(ax)
    g = 9.8
    u = 28.0
    for deg, col, ls in [(30, SLATE, "--"), (45, TEAL, "-"), (60, NAVY, "-.")]:
        th = np.radians(deg)
        T = 2 * u * np.sin(th) / g
        t = np.linspace(0, T, 200)
        x = u * np.cos(th) * t
        y = u * np.sin(th) * t - 0.5 * g * t**2
        ax.plot(x, y, color=col, linestyle=ls, linewidth=2.2, label=rf"$\theta = {deg}^\circ$ ($R={x[-1]:.1f}$ m)")
    # Annotate 45 deg peak
    th45 = np.radians(45)
    H = (u * np.sin(th45))**2 / (2 * g)
    R = u**2 / g
    ax.scatter([R / 2], [H], color=CORAL, s=45, zorder=5)
    ax.annotate(r"Max Height $H_{max}$ ($v_y = 0, v_x = u\cos\theta$)",
                xy=(R / 2, H), xytext=(R / 2 + 5, H + 5),
                arrowprops=dict(arrowstyle="->", color=CORAL, lw=1.3),
                fontsize=8.5, color=NAVY, fontweight="bold")
    ax.annotate("", xy=(14, 14), xytext=(0, 0),
                arrowprops=dict(arrowstyle="->", color=CORAL, lw=2.0))
    ax.text(9, 12.5, r"$\vec{u}$", fontsize=11, color=CORAL, fontweight="bold")
    ax.set_xlabel("Horizontal Displacement x (m)", color=NAVY, fontsize=9.5)
    ax.set_ylabel("Vertical Height y (m)", color=NAVY, fontsize=9.5)
    ax.set_xlim(0, 90)
    ax.set_ylim(0, 35)
    ax.legend(frameon=True, facecolor=BG, edgecolor=GRID, fontsize=8.5)
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_phys_fbd_incline(out: Path):
    fig, ax = new_figure("Free Body Diagram on Inclined Plane",
                         r"Normal $N = mg\cos\theta$,  Down-slope $mg\sin\theta$,  Friction $f_s \leq \mu_s N$",
                         "Physics")
    schematic_axes(ax, (0, 10), (0, 6))
    # Wedge triangle
    tri = Polygon([[1.5, 0.8], [8.5, 0.8], [8.5, 4.6]], closed=True, facecolor=CARD_BG, edgecolor=NAVY, lw=2)
    ax.add_patch(tri)
    ax.text(2.6, 1.05, r"$\theta$", fontsize=12, color=NAVY, fontweight="bold")
    # Block rotated at incline angle
    angle = np.arctan((4.6 - 0.8) / 7.0)
    deg = np.degrees(angle)
    cx, cy = 5.3, 2.86
    ux, uy = np.cos(angle), np.sin(angle)
    nx, ny = -np.sin(angle), np.cos(angle)
    w, h = 1.4, 0.9
    pts = [
        [cx - w/2*ux, cy - w/2*uy],
        [cx + w/2*ux, cy + w/2*uy],
        [cx + w/2*ux + h*nx, cy + w/2*uy + h*ny],
        [cx - w/2*ux + h*nx, cy - w/2*uy + h*ny],
    ]
    ax.add_patch(Polygon(pts, closed=True, facecolor=TEAL_SOFT, edgecolor=TEAL_DARK, lw=2))
    bx, by = cx + 0.45*nx, cy + 0.45*ny
    ax.scatter([bx], [by], color=NAVY, s=30, zorder=6)
    # Forces
    arrow(ax, (bx, by), (bx + 1.8*nx, by + 1.8*ny), color=TEAL_DARK, lw=2.3)
    ax.text(bx + 1.85*nx - 0.3, by + 1.9*ny, r"$N = mg\cos\theta$", color=TEAL_DARK, fontsize=9.5, fontweight="bold")
    arrow(ax, (bx, by), (bx, by - 2.1), color=CORAL, lw=2.3)
    ax.text(bx + 0.15, by - 2.15, r"$mg$", color=CORAL, fontsize=10, fontweight="bold")
    arrow(ax, (bx, by), (bx - 1.7*ux, by - 1.7*uy), color=AMBER, lw=2.1)
    ax.text(bx - 2.4*ux, by - 1.7*uy + 0.2, r"$mg\sin\theta$", color=AMBER, fontsize=9.5, fontweight="bold")
    arrow(ax, (bx, by), (bx + 1.6*ux, by + 1.6*uy), color=INDIGO, lw=2.1)
    ax.text(bx + 1.65*ux, by + 1.65*uy + 0.1, r"$f = \mu N$", color=INDIGO, fontsize=9.5, fontweight="bold")
    arrow(ax, (bx, by), (bx - 1.5*nx, by - 1.5*ny), color=SLATE, lw=1.6)
    ax.text(bx - 1.6*nx + 0.1, by - 1.5*ny - 0.2, r"$mg\cos\theta$", color=SLATE, fontsize=8.5)
    box(ax, 0.3, 4.3, 3.3, 1.35, "Acceleration along slope:\n" + r"$a = g(\sin\theta - \mu_k\cos\theta)$" + "\nAngle of repose: " + r"$\tan\theta_r = \mu_s$", fc=CARD_BG, ec=NAVY, fontsize=8.2)
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_phys_circular_banking(out: Path):
    fig, ax = new_figure("Circular Motion & Banked Road Curve",
                         r"Optimum speed $v_0 = \sqrt{Rg\tan\theta}$,  Max safe speed $v_{max} = \sqrt{Rg\frac{\mu_s + \tan\theta}{1 - \mu_s\tan\theta}}$",
                         "Physics")
    clean_axes(ax)
    R = 100.0
    g = 9.8
    theta_deg = np.linspace(2, 35, 200)
    th = np.radians(theta_deg)
    v_opt = np.sqrt(R * g * np.tan(th))
    v_max_02 = np.sqrt(R * g * (0.2 + np.tan(th)) / (1 - 0.2 * np.tan(th)))
    v_max_04 = np.sqrt(R * g * (0.4 + np.tan(th)) / (1 - 0.4 * np.tan(th)))
    ax.plot(theta_deg, v_opt, color=NAVY, lw=2.3, label=r"Optimum ($\mu=0$, zero wear): $\sqrt{Rg\tan\theta}$")
    ax.plot(theta_deg, v_max_02, color=TEAL, lw=2.2, linestyle="--", label=r"Max speed ($\mu_s = 0.2$)")
    ax.plot(theta_deg, v_max_04, color=AMBER, lw=2.2, linestyle="-.", label=r"Max speed ($\mu_s = 0.4$)")
    ax.fill_between(theta_deg, v_opt, v_max_04, color=TEAL_SOFT, alpha=0.55)
    ax.set_xlabel(r"Banking Angle $\theta$ (degrees) for $R = 100$ m", color=NAVY, fontsize=9.5)
    ax.set_ylabel("Permissible Speed v (m/s)", color=NAVY, fontsize=9.5)
    ax.legend(frameon=True, facecolor=BG, edgecolor=GRID, fontsize=8.5)
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_phys_rotational(out: Path):
    fig, ax = new_figure("Rotational Dynamics & Moments of Inertia",
                         r"Parallel Axis: $I = I_{cm} + Md^2$  |  Rolling acceleration: $a = \frac{g\sin\theta}{1 + k^2/R^2}$",
                         "Physics")
    schematic_axes(ax, (0, 10), (0, 6))
    bodies = [
        ("Hollow Ring", r"$I = MR^2$", r"$k^2/R^2 = 1.0$", 1.25),
        ("Solid Disc", r"$I = \frac{1}{2}MR^2$", r"$k^2/R^2 = 0.5$", 3.75),
        ("Hollow Sphere", r"$I = \frac{2}{3}MR^2$", r"$k^2/R^2 = 0.67$", 6.25),
        ("Solid Sphere", r"$I = \frac{2}{5}MR^2$", r"$k^2/R^2 = 0.4$", 8.75),
    ]
    for idx, (name, form, k2, cx) in enumerate(bodies):
        fc = TEAL_SOFT if idx in (1, 3) else BG
        lw = 4.5 if idx == 0 else (3.0 if idx == 2 else 1.8)
        ax.add_patch(Circle((cx, 4.1), 0.78, facecolor=fc, edgecolor=NAVY, lw=lw))
        if idx in (2, 3):
            ax.add_patch(Arc((cx, 4.1), 1.56, 0.5, angle=0, theta1=0, theta2=360, color=TEAL_DARK, ls="--", lw=1.2))
        ax.plot([cx, cx], [3.1, 5.1], color=CORAL, ls=":", lw=1.4)
        ax.text(cx, 2.75, name, ha="center", fontsize=9.2, fontweight="bold", color=NAVY)
        ax.text(cx, 2.25, form, ha="center", fontsize=9.5, color=TEAL_DARK, fontweight="bold")
        ax.text(cx, 1.75, k2, ha="center", fontsize=8.3, color=SLATE)
    box(ax, 0.6, 0.25, 8.8, 1.05,
        "Rolling Race Down an Incline (Fastest to Slowest):\n"
        "Solid Sphere (a = 0.71 g sinθ)  >  Solid Disc (0.67 g sinθ)  >  Hollow Sphere (0.60 g sinθ)  >  Ring (0.50 g sinθ)",
        fc=TEAL_SOFT, ec=TEAL, fontsize=8.4)
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_phys_gravitation(out: Path):
    fig, ax = new_figure("Gravitation: Field Intensity g(r) & Orbital Energy",
                         r"Inside solid sphere: $g \propto r$  |  Outside: $g \propto 1/r^2$  |  $v_e = \sqrt{2}\,v_o = \sqrt{2GM/R}$",
                         "Physics")
    clean_axes(ax)
    r_in = np.linspace(0, 1.0, 100)
    r_out = np.linspace(1.0, 4.0, 200)
    ax.plot(r_in, r_in, color=TEAL, lw=2.5, label=r"Inside Earth ($r < R$): $g(r) = g_0 (r/R)$")
    ax.plot(r_out, 1.0 / r_out**2, color=NAVY, lw=2.5, label=r"Outside Earth ($r \geq R$): $g(r) = g_0 (R/r)^2$")
    ax.axvline(1.0, color=CORAL, ls="--", lw=1.3)
    ax.scatter([1.0], [1.0], color=CORAL, s=50, zorder=5)
    ax.annotate(r"Surface $r = R$, $g = g_0 = 9.8\ \mathrm{m/s^2}$", xy=(1.0, 1.0), xytext=(1.45, 0.92),
                arrowprops=dict(arrowstyle="->", color=CORAL, lw=1.3), fontsize=8.5, fontweight="bold", color=NAVY)
    ax.text(2.15, 0.55, "Orbital Energies:\n" + r"$K = +\frac{GMm}{2r}$" + "\n" + r"$U = -\frac{GMm}{r}$" + "\n" + r"$E = -\frac{GMm}{2r}$",
            bbox=dict(boxstyle="round,pad=0.4", fc=TEAL_SOFT, ec=TEAL), fontsize=8.5, color=NAVY)
    ax.set_xlabel("Normalized Radial Distance (r / R)", color=NAVY, fontsize=9.5)
    ax.set_ylabel(r"Gravitational Field ($g / g_0$)", color=NAVY, fontsize=9.5)
    ax.set_xlim(0, 4.0)
    ax.set_ylim(0, 1.18)
    ax.legend(frameon=True, facecolor=BG, edgecolor=GRID, fontsize=8.3, loc="upper right")
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_phys_thermodynamics(out: Path):
    fig, ax = new_figure("Thermodynamics: Carnot Cycle P-V Indicator Diagram",
                         r"Efficiency $\eta = 1 - \frac{T_2}{T_1} = 1 - \frac{Q_2}{Q_1}$  |  Net Work $W = \oint P\,dV$ (shaded area)",
                         "Physics")
    clean_axes(ax)
    gamma = 1.4
    # A(1, 5) -> B(2.2, 5/2.2) isothermal T1; B->C adiabatic; C->D isothermal T2; D->A adiabatic
    v1, p1 = 1.0, 5.0
    v2 = 2.2
    p2 = p1 * v1 / v2
    v3 = 3.8
    p3 = p2 * (v2 / v3) ** gamma
    v4 = v1 * (v3 / v2)
    p4 = p3 * v3 / v4

    v_ab = np.linspace(v1, v2, 80); p_ab = p1 * v1 / v_ab
    v_bc = np.linspace(v2, v3, 80); p_bc = p2 * (v2 / v_bc) ** gamma
    v_cd = np.linspace(v3, v4, 80); p_cd = p3 * v3 / v_cd
    v_da = np.linspace(v4, v1, 80); p_da = p4 * (v4 / v_da) ** gamma

    ax.plot(v_ab, p_ab, color=CORAL, lw=2.4, label=r"1->2 Isothermal Expansion ($T_1$, $+Q_1$)")
    ax.plot(v_bc, p_bc, color=NAVY, lw=2.4, label=r"2->3 Adiabatic Expansion ($Q=0$)")
    ax.plot(v_cd, p_cd, color=TEAL, lw=2.4, label=r"3->4 Isothermal Compression ($T_2$, $-Q_2$)")
    ax.plot(v_da, p_da, color=INDIGO, lw=2.4, label=r"4->1 Adiabatic Compression ($Q=0$)")
    v_poly = np.concatenate([v_ab, v_bc, v_cd, v_da])
    p_poly = np.concatenate([p_ab, p_bc, p_cd, p_da])
    ax.fill(v_poly, p_poly, color=TEAL_SOFT, alpha=0.7)
    for lbl, vx, px, dx, dy in [("A", v1, p1, 0.08, 0.15), ("B", v2, p2, 0.08, 0.15),
                                ("C", v3, p3, 0.08, -0.25), ("D", v4, p4, -0.22, -0.22)]:
        ax.scatter([vx], [px], color=NAVY, s=38, zorder=5)
        ax.text(vx + dx, px + dy, lbl, fontweight="bold", color=NAVY, fontsize=9.5)
    ax.text(2.1, 1.9, "Work Done\n" + r"$W = Q_1 - Q_2$", ha="center", fontsize=9, fontweight="bold", color=TEAL_DARK)
    ax.set_xlabel("Volume V (L)", color=NAVY, fontsize=9.5)
    ax.set_ylabel("Pressure P (atm)", color=NAVY, fontsize=9.5)
    ax.set_xlim(0.6, 4.3)
    ax.set_ylim(0.3, 5.6)
    ax.legend(frameon=True, facecolor=BG, edgecolor=GRID, fontsize=8.0, loc="upper right")
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_phys_shm(out: Path):
    fig, ax = new_figure("Simple Harmonic Motion: Energy vs Displacement",
                         r"$U(x) = \frac{1}{2}kx^2$,  $K(x) = \frac{1}{2}k(A^2 - x^2)$,  Total $E = \frac{1}{2}kA^2 = \mathrm{const}$",
                         "Physics")
    clean_axes(ax)
    x = np.linspace(-1.0, 1.0, 200)
    U = x**2
    K = 1.0 - x**2
    E = np.ones_like(x)
    ax.plot(x, U, color=NAVY, lw=2.5, label=r"Potential Energy $U = \frac{1}{2}kx^2$")
    ax.plot(x, K, color=TEAL, lw=2.5, label=r"Kinetic Energy $K = \frac{1}{2}k(A^2 - x^2)$")
    ax.plot(x, E, color=CORAL, lw=2.0, ls="--", label=r"Total Mechanical Energy $E = \frac{1}{2}kA^2$")
    xc = 1 / np.sqrt(2)
    ax.scatter([-xc, xc], [0.5, 0.5], color=AMBER, s=55, zorder=5)
    ax.annotate(r"$K = U$ at $x = \pm A/\sqrt{2}$", xy=(xc, 0.5), xytext=(0.15, 0.25),
                arrowprops=dict(arrowstyle="->", color=AMBER, lw=1.4), fontsize=8.8, fontweight="bold", color=NAVY)
    ax.set_xticks([-1, -xc, 0, xc, 1])
    ax.set_xticklabels(["-A", r"$-A/\sqrt{2}$", "0", r"$+A/\sqrt{2}$", "+A"])
    ax.set_xlabel("Displacement x from Mean Position", color=NAVY, fontsize=9.5)
    ax.set_ylabel("Normalized Energy (Energy / E)", color=NAVY, fontsize=9.5)
    ax.set_ylim(0, 1.25)
    ax.legend(frameon=True, facecolor=BG, edgecolor=GRID, fontsize=8.3, loc="upper center")
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_phys_electrostatics(out: Path):
    fig, ax = new_figure("Electrostatics: Electric Dipole Field Lines & Equipotentials",
                         r"Dipole moment $\vec{p} = q(2\vec{a})$  |  $E_{axial} = \frac{2kp}{r^3}$  |  $E_{eq} = \frac{kp}{r^3}$",
                         "Physics")
    clean_axes(ax, show_grid=False)
    Y, X = np.mgrid[-2.5:2.5:120j, -3.5:3.5:160j]
    d = 1.1
    r1 = np.hypot(X + d, Y) + 1e-4
    r2 = np.hypot(X - d, Y) + 1e-4
    Ex = (X + d) / r1**3 - (X - d) / r2**3
    Ey = Y / r1**3 - Y / r2**3
    V = 1.0 / r1 - 1.0 / r2
    ax.streamplot(X, Y, Ex, Ey, color=TEAL_DARK, linewidth=1.1, density=1.25, arrowsize=1.0)
    ax.contour(X, Y, V, levels=[-1.5, -0.6, -0.2, 0, 0.2, 0.6, 1.5], colors=SLATE, linestyles="--", linewidths=0.9)
    ax.add_patch(Circle((-d, 0), 0.22, facecolor=CORAL, edgecolor=NAVY, lw=1.5, zorder=6))
    ax.text(-d, 0, "+q", color="white", ha="center", va="center", fontweight="bold", fontsize=9.5, zorder=7)
    ax.add_patch(Circle((d, 0), 0.22, facecolor=NAVY, edgecolor=NAVY, lw=1.5, zorder=6))
    ax.text(d, 0, "-q", color="white", ha="center", va="center", fontweight="bold", fontsize=9.5, zorder=7)
    ax.text(0, 2.05, "Zero-Potential Equatorial Plane (V = 0)", ha="center", fontsize=8.5,
            color=NAVY, bbox=dict(boxstyle="round,pad=0.25", fc=TEAL_SOFT, ec=TEAL))
    ax.set_xlabel("Axial Axis (x)", color=NAVY, fontsize=9)
    ax.set_ylabel("Equatorial Axis (y)", color=NAVY, fontsize=9)
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_phys_wheatstone(out: Path):
    fig, ax = new_figure("Current Electricity: Balanced Wheatstone Bridge",
                         r"Null Deflection Condition ($I_g = 0$): $\frac{R_1}{R_2} = \frac{R_3}{R_4}$  |  Kirchhoff Laws: $\sum I = 0, \sum \Delta V = 0$",
                         "Physics")
    schematic_axes(ax, (0, 10), (0, 6))
    A, B, C, D = (2.2, 3.3), (5.0, 5.2), (7.8, 3.3), (5.0, 1.4)
    for p1, p2 in [(A, B), (B, C), (A, D), (D, C), (B, D)]:
        ax.plot([p1[0], p2[0]], [p1[1], p2[1]], color=NAVY, lw=2.2)
    # Battery branch
    ax.plot([A[0], 1.2, 1.2, 8.8, 8.8, C[0]], [A[1], 3.3, 0.55, 0.55, 3.3, C[1]], color=SLATE, lw=1.8)
    box(ax, 4.3, 0.2, 1.4, 0.65, "EMF E", fc=NAVY, ec=NAVY, text_color="white", fontsize=8.8)
    # Resistors as neat labeled boxes
    for (p1, p2, lbl) in [(A, B, "R1"), (B, C, "R2"), (A, D, "R3"), (D, C, "R4")]:
        mx, my = (p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2
        box(ax, mx - 0.45, my - 0.28, 0.9, 0.56, lbl, fc=TEAL_SOFT, ec=TEAL_DARK, fontsize=9)
    # Galvanometer circle
    ax.add_patch(Circle((5.0, 3.3), 0.45, facecolor=BG, edgecolor=CORAL, lw=2.2, zorder=5))
    ax.text(5.0, 3.3, "G", ha="center", va="center", fontsize=11, fontweight="bold", color=CORAL, zorder=6)
    ax.text(5.75, 3.3, r"$I_g = 0$ at balance", fontsize=8.5, color=CORAL, fontweight="bold")
    for lbl, pt, dx, dy in [("A", A, -0.3, 0.2), ("B", B, 0, 0.28), ("C", C, 0.28, 0.2), ("D", D, 0, -0.35)]:
        ax.scatter([pt[0]], [pt[1]], color=NAVY, s=36, zorder=6)
        ax.text(pt[0] + dx, pt[1] + dy, lbl, ha="center", fontweight="bold", color=NAVY, fontsize=9.5)
    box(ax, 0.2, 4.7, 2.7, 1.1, "Balance Formula:\n" + r"$R_1 R_4 = R_2 R_3$" + "\n" + r"$V_B = V_D$", fc=CARD_BG, ec=NAVY, fontsize=8.5)
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_phys_ac_phasor(out: Path):
    fig, ax = new_figure("Alternating Current: Series LCR Resonance Curve",
                         r"Impedance $Z = \sqrt{R^2 + (X_L - X_C)^2}$  |  Resonance $\omega_0 = \frac{1}{\sqrt{LC}}$,  $Q = \frac{\omega_0 L}{R}$",
                         "Physics")
    clean_axes(ax)
    w = np.linspace(0.2, 2.5, 400)
    w0 = 1.0
    for R, col, lbl in [(0.18, TEAL, "High Q (Low R, sharp tuning)"),
                        (0.35, NAVY, "Medium Q"),
                        (0.70, SLATE, "Low Q (High R, broad peak)")]:
        Z = np.sqrt(R**2 + (w - 1.0 / w)**2)
        I = 1.0 / Z
        ax.plot(w, I, color=col, lw=2.3, label=lbl)
    ax.axvline(w0, color=CORAL, ls="--", lw=1.4)
    ax.annotate(r"Resonance $\omega_0 = 1/\sqrt{LC}$ ($X_L = X_C, Z_{min} = R$)",
                xy=(1.0, 5.55), xytext=(1.25, 4.9),
                arrowprops=dict(arrowstyle="->", color=CORAL, lw=1.3), fontsize=8.5, fontweight="bold", color=NAVY)
    ax.set_xlabel(r"Normalized Angular Frequency ($\omega / \omega_0$)", color=NAVY, fontsize=9.5)
    ax.set_ylabel("Current Amplitude I (A)", color=NAVY, fontsize=9.5)
    ax.set_xlim(0.2, 2.5)
    ax.legend(frameon=True, facecolor=BG, edgecolor=GRID, fontsize=8.3)
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_phys_ray_optics(out: Path):
    fig, ax = new_figure("Ray Optics: Convex Lens Image Formation",
                         r"Lens Formula: $\frac{1}{v} - \frac{1}{u} = \frac{1}{f}$  |  Lensmaker: $\frac{1}{f} = (n-1)\left(\frac{1}{R_1}-\frac{1}{R_2}\right)$",
                         "Physics")
    schematic_axes(ax, (0, 10), (0, 6))
    # Principal axis
    ax.plot([0.3, 9.7], [3.0, 3.0], color=SLATE, lw=1.4, ls="--")
    # Convex lens at x=5
    t = np.linspace(-1.7, 1.7, 80)
    xl = 5.0 - 0.28 * (1 - (t / 1.7)**2)
    xr = 5.0 + 0.28 * (1 - (t / 1.7)**2)
    ax.fill(np.concatenate([xl, xr[::-1]]), np.concatenate([3 + t, 3 + t[::-1]]),
            facecolor=TEAL_SOFT, edgecolor=TEAL_DARK, lw=2.0)
    # Focal points F1=3.2, 2F1=1.4, F2=6.8, 2F2=8.6
    for xpt, lbl in [(1.4, "2F1"), (3.2, "F1"), (5.0, "O"), (6.8, "F2"), (8.6, "2F2")]:
        ax.scatter([xpt], [3.0], color=NAVY, s=28, zorder=5)
        ax.text(xpt, 2.62, lbl, ha="center", fontsize=8.5, fontweight="bold", color=NAVY)
    # Object at x=2.0 (between F1 and 2F1), height 1.1 -> u=-3.0, f=1.8 -> v=4.5 -> x=9.5? Let's use u=-3.2, f=1.6 -> v=3.2 (at 2F)
    # Better: Object at x=1.8 (beyond 2F1? No, 2F1=1.8 -> u=-3.2, f=1.6 -> wait F1=3.2 means f=1.8, object at x=1.2 => u=-3.8, v=1/(1/1.8-1/3.8)=3.42 -> x=8.42, hi=-1.1*(3.42/3.8)=-0.99
    ox, oh = 1.2, 1.2
    ix, ih = 8.42, -1.08
    arrow(ax, (ox, 3.0), (ox, 3.0 + oh), color=NAVY, lw=2.5)
    ax.text(ox, 4.35, "Object (AB)", ha="center", fontsize=8.5, fontweight="bold", color=NAVY)
    arrow(ax, (ix, 3.0), (ix, 3.0 + ih), color=CORAL, lw=2.5)
    ax.text(ix, 1.62, "Real, Inverted\nImage (A'B')", ha="center", fontsize=8.3, fontweight="bold", color=CORAL)
    # Ray 1: parallel -> through F2 -> image tip
    ax.plot([ox, 5.0, ix], [3.0 + oh, 3.0 + oh, 3.0 + ih], color=TEAL_DARK, lw=1.8)
    # Ray 2: through optical center O
    ax.plot([ox, ix], [3.0 + oh, 3.0 + ih], color=AMBER, lw=1.8)
    # Ray 3: through F1 -> parallel
    ax.plot([ox, 5.0, ix], [3.0 + oh, 3.0 + ih, 3.0 + ih], color=INDIGO, lw=1.4, ls=":")
    box(ax, 0.3, 0.25, 9.4, 0.85,
        r"Magnification $m = \frac{h_i}{h_o} = \frac{v}{u}$   |   Power $P = \frac{1}{f(\mathrm{m})}$ (Dioptre)   |   Sign Convention: Incident ray left $\rightarrow$ right (+)",
        fc=CARD_BG, ec=GRID, fontsize=8.3)
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_phys_ydse(out: Path):
    fig, ax = new_figure("Wave Optics: Young's Double Slit Interference (YDSE)",
                         r"Intensity $I = 4I_0\cos^2(\phi/2)$  |  Fringe Width $\beta = \frac{\lambda D}{d}$  |  Path diff $\Delta x = d\sin\theta$",
                         "Physics")
    clean_axes(ax)
    y = np.linspace(-3.0, 3.0, 500)
    I_int = 4.0 * np.cos(np.pi * y)**2
    # Single-slit diffraction envelope
    env = 4.0 * np.sinc(y / 2.2)**2
    I_comb = I_int * (env / 4.0)
    ax.plot(y, I_int, color=TEAL, lw=2.1, ls="--", alpha=0.85, label="Pure YDSE Interference (equal maxima 4I0)")
    ax.plot(y, I_comb, color=NAVY, lw=2.4, label="Diffraction-Modulated Intensity")
    ax.fill_between(y, 0, I_comb, color=TEAL_SOFT, alpha=0.65)
    ax.annotate("", xy=(1.0, 4.15), xytext=(0.0, 4.15), arrowprops=dict(arrowstyle="<->", color=CORAL, lw=1.8))
    ax.text(0.5, 4.28, r"$\beta = \lambda D / d$", ha="center", color=CORAL, fontweight="bold", fontsize=9.2)
    ax.set_xlabel(r"Screen Position ($y / \beta$, Fringe Order n)", color=NAVY, fontsize=9.5)
    ax.set_ylabel(r"Relative Intensity ($I / I_0$)", color=NAVY, fontsize=9.5)
    ax.set_ylim(0, 4.8)
    ax.legend(frameon=True, facecolor=BG, edgecolor=GRID, fontsize=8.2, loc="upper right")
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_phys_bohr_atom(out: Path):
    fig, ax = new_figure("Modern Physics: Hydrogen Atom Energy Levels & Spectral Series",
                         r"$E_n = -\frac{13.6}{n^2}\ \mathrm{eV}$  |  $\frac{1}{\lambda} = R_H\left(\frac{1}{n_1^2} - \frac{1}{n_2^2}\right)$,  $R_H = 1.097\times 10^7\ \mathrm{m}^{-1}$",
                         "Physics")
    schematic_axes(ax, (0, 10), (0, 6.2))
    levels = [(1, -13.6, 0.7), (2, -3.40, 2.7), (3, -1.51, 3.9), (4, -0.85, 4.65), (5, -0.54, 5.15), (99, 0.0, 5.75)]
    for n, e, y in levels:
        ax.plot([1.0, 8.8], [y, y], color=NAVY if n < 99 else SLATE, lw=1.8 if n < 99 else 1.2, ls="-" if n < 99 else "--")
        lbl = f"n = {n}" if n < 99 else r"n = $\infty$"
        ax.text(0.2, y, lbl, va="center", fontsize=8.5, fontweight="bold", color=NAVY)
        ax.text(9.0, y, f"{e:.2f} eV", va="center", fontsize=8.3, color=SLATE)
    # Lyman (UV)
    for idx, ytop in enumerate([2.7, 3.9, 4.65]):
        arrow(ax, (2.0 + idx * 0.45, ytop), (2.0 + idx * 0.45, 0.7), color=INDIGO, lw=1.8)
    ax.text(2.45, 1.65, "Lyman\n(UV)", ha="center", fontsize=8.5, fontweight="bold", color=INDIGO,
            bbox=dict(fc=BG, ec=INDIGO, boxstyle="round,pad=0.2"))
    # Balmer (Visible)
    for idx, ytop in enumerate([3.9, 4.65, 5.15]):
        arrow(ax, (4.5 + idx * 0.45, ytop), (4.5 + idx * 0.45, 2.7), color=TEAL_DARK, lw=1.8)
    ax.text(4.95, 3.25, "Balmer\n(Visible)", ha="center", fontsize=8.5, fontweight="bold", color=TEAL_DARK,
            bbox=dict(fc=BG, ec=TEAL_DARK, boxstyle="round,pad=0.2"))
    # Paschen (IR)
    for idx, ytop in enumerate([4.65, 5.15]):
        arrow(ax, (7.0 + idx * 0.5, ytop), (7.0 + idx * 0.5, 3.9), color=CORAL, lw=1.8)
    ax.text(7.25, 4.25, "Paschen\n(IR)", ha="center", fontsize=8.5, fontweight="bold", color=CORAL,
            bbox=dict(fc=BG, ec=CORAL, boxstyle="round,pad=0.2"))
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_phys_pn_junction(out: Path):
    fig, ax = new_figure("Semiconductors: P-N Junction & Zener Diode V-I Characteristics",
                         r"Si Knee Voltage $V_k \approx 0.7\ \mathrm{V}$, Ge $V_k \approx 0.3\ \mathrm{V}$  |  Zener voltage regulation in reverse breakdown",
                         "Physics")
    clean_axes(ax)
    vf = np.linspace(0, 1.0, 200)
    ifwd = 0.08 * (np.exp(5.2 * np.maximum(vf - 0.55, 0)) - 1)
    vr = np.linspace(-3.4, 0, 200)
    irev = -0.08 - 0.06 * np.exp(6.0 * np.maximum(-vr - 2.6, 0))
    ax.plot(vf, np.clip(ifwd, 0, 4.5), color=TEAL, lw=2.6, label="Forward Bias (mA scale)")
    ax.plot(vr, np.clip(irev, -4.2, 0), color=NAVY, lw=2.6, label="Reverse Bias & Zener Breakdown")
    ax.axhline(0, color=NAVY, lw=1.2)
    ax.axvline(0, color=NAVY, lw=1.2)
    ax.axvline(0.7, color=AMBER, ls="--", lw=1.2)
    ax.text(0.73, 2.2, r"Knee $V_k \approx 0.7$ V (Si)", color=AMBER, fontweight="bold", fontsize=8.5)
    ax.axvline(-2.8, color=CORAL, ls="--", lw=1.2)
    ax.text(-2.72, -2.8, r"Zener Breakdown $V_Z$", color=CORAL, fontweight="bold", fontsize=8.5)
    ax.set_xlabel("Applied Bias Voltage V (Volts)", color=NAVY, fontsize=9.5)
    ax.set_ylabel("Diode Current I (Forward mA / Reverse uA-mA)", color=NAVY, fontsize=9.5)
    ax.set_xlim(-3.6, 1.4)
    ax.set_ylim(-4.5, 4.8)
    ax.legend(frameon=True, facecolor=BG, edgecolor=GRID, fontsize=8.3, loc="upper left")
    fig.savefig(out, dpi=150)
    plt.close(fig)


# =====================================================================
# CHEMISTRY DIAGRAMS (13)
# =====================================================================

def draw_chem_orbitals(out: Path):
    fig, ax = new_figure("Atomic Structure: Radial Probability Distribution 4*pi*r^2*R^2",
                         r"Radial Nodes $= n - l - 1$  |  Angular Nodes $= l$  |  Total Nodes $= n - 1$",
                         "Chemistry")
    clean_axes(ax)
    r = np.linspace(0, 18, 400)
    p1s = 4 * r**2 * np.exp(-2 * r)
    p2s = (1 / 8) * r**2 * (2 - r)**2 * np.exp(-r)
    p2p = (1 / 24) * r**4 * np.exp(-r)
    ax.plot(r, p1s / p1s.max(), color=NAVY, lw=2.4, label="1s Orbital (0 radial nodes, peak at a0)")
    ax.plot(r, p2s / p2s.max(), color=TEAL, lw=2.4, label="2s Orbital (1 radial node at r = 2a0)")
    ax.plot(r, p2p / p2p.max(), color=CORAL, lw=2.2, ls="--", label="2p Orbital (0 radial nodes, peak at 4a0)")
    ax.scatter([2.0], [0.0], color=AMBER, s=55, zorder=5)
    ax.annotate("2s Radial Node (r = 2a0)", xy=(2.0, 0.02), xytext=(3.6, 0.25),
                arrowprops=dict(arrowstyle="->", color=AMBER, lw=1.4), fontsize=8.5, fontweight="bold", color=NAVY)
    ax.set_xlabel(r"Distance from Nucleus ($r / a_0$)", color=NAVY, fontsize=9.5)
    ax.set_ylabel("Normalized Radial Probability Density", color=NAVY, fontsize=9.5)
    ax.set_xlim(0, 14)
    ax.set_ylim(0, 1.15)
    ax.legend(frameon=True, facecolor=BG, edgecolor=GRID, fontsize=8.3)
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_chem_vsepr(out: Path):
    fig, ax = new_figure("Chemical Bonding: VSEPR Geometries & Hybridization Matrix",
                         r"Repulsion order: $\mathrm{lp-lp} > \mathrm{lp-bp} > \mathrm{bp-bp}$  |  Steric Number $= \sigma\mathrm{-bonds} + \mathrm{lone\ pairs}$",
                         "Chemistry")
    schematic_axes(ax, (0, 10), (0, 6))
    items = [
        ("sp (SN=2)", "Linear (180°)", "BeCl2, CO2", 0.3, 3.3),
        ("sp2 (SN=3)", "Trigonal Planar (120°)", "BF3, SO3", 3.55, 3.3),
        ("sp3 (SN=4)", "Tetrahedral (109.5°)", "CH4, NH4+", 6.8, 3.3),
        ("sp3 (1 lp)", "Trigonal Pyramidal (107°)", "NH3, PCl3", 0.3, 0.6),
        ("sp3d (SN=5)", "Trigonal Bipyramidal", "PCl5 (90°, 120°)", 3.55, 0.6),
        ("sp3d2 (SN=6)", "Octahedral (90°)", "SF6, [Co(NH3)6]3+", 6.8, 0.6),
    ]
    for hyb, geom, ex, x, y in items:
        box(ax, x, y, 2.9, 2.15, f"{hyb}\n\n{geom}\nEx: {ex}", fc=CARD_BG, ec=TEAL, fontsize=8.4)
        # tiny header stripe
        box(ax, x + 0.15, y + 1.55, 2.6, 0.48, hyb, fc=NAVY, ec=NAVY, text_color="white", fontsize=8.6)
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_chem_periodic_trends(out: Path):
    fig, ax = new_figure("Periodic Classification: Ionization Enthalpy Across Period 2 & 3",
                         r"Anomalies due to stable half-filled ($p^3$: N, P) and fully-filled ($s^2$: Be, Mg) subshells",
                         "Chemistry")
    clean_axes(ax)
    p2_el = ["Li", "Be", "B", "C", "N", "O", "F", "Ne"]
    p2_ie = [520, 899, 801, 1086, 1402, 1314, 1681, 2081]
    p3_el = ["Na", "Mg", "Al", "Si", "P", "S", "Cl", "Ar"]
    p3_ie = [496, 738, 578, 786, 1012, 1000, 1251, 1521]
    x = np.arange(8)
    ax.plot(x, p2_ie, marker="o", color=NAVY, lw=2.4, markersize=7, label="Period 2 (Li -> Ne)")
    ax.plot(x, p3_ie, marker="s", color=TEAL, lw=2.4, markersize=7, label="Period 3 (Na -> Ar)")
    for i, (e2, v2, e3, v3) in enumerate(zip(p2_el, p2_ie, p3_el, p3_ie)):
        ax.text(i, v2 + 65, e2, ha="center", fontsize=8.5, fontweight="bold", color=NAVY)
        ax.text(i, v3 - 125, e3, ha="center", fontsize=8.5, fontweight="bold", color=TEAL_DARK)
    ax.annotate("Dip: Be(2s2) > B(2p1)\n& N(2p3) > O(2p4)", xy=(4, 1402), xytext=(1.6, 1750),
                arrowprops=dict(arrowstyle="->", color=CORAL, lw=1.4), fontsize=8.4, fontweight="bold", color=CORAL)
    ax.set_xticks(x)
    ax.set_xticklabels([f"Grp {g}" for g in [1, 2, 13, 14, 15, 16, 17, 18]])
    ax.set_ylabel("First Ionization Enthalpy IE1 (kJ/mol)", color=NAVY, fontsize=9.5)
    ax.set_ylim(250, 2300)
    ax.legend(frameon=True, facecolor=BG, edgecolor=GRID, fontsize=8.5, loc="lower right")
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_chem_equilibrium(out: Path):
    fig, ax = new_figure("Chemical Equilibrium: Forward vs Reverse Rates & Kc",
                         r"Dynamic Equilibrium: $r_f = r_r$  |  $K_p = K_c (RT)^{\Delta n_g}$  |  $\Delta G^\circ = -RT\ln K$",
                         "Chemistry")
    clean_axes(ax)
    t = np.linspace(0, 10, 250)
    rf = 1.0 + 3.0 * np.exp(-0.7 * t)
    rr = 1.0 - 1.0 * np.exp(-0.7 * t)
    ax.plot(t, rf, color=NAVY, lw=2.5, label=r"Forward Rate $r_f = k_f[A]^a$")
    ax.plot(t, rr, color=TEAL, lw=2.5, label=r"Reverse Rate $r_r = k_r[B]^b$")
    ax.axvline(5.5, color=CORAL, ls="--", lw=1.4)
    ax.axhline(1.0, color=SLATE, ls=":", lw=1.2)
    ax.text(5.7, 2.7, "Equilibrium Established\n" + r"$r_f = r_r > 0$" + "\n" + r"$Q_c = K_c, \Delta G = 0$",
            fontsize=8.8, fontweight="bold", color=NAVY, bbox=dict(fc=TEAL_SOFT, ec=TEAL, boxstyle="round,pad=0.35"))
    ax.set_xlabel("Reaction Time (t)", color=NAVY, fontsize=9.5)
    ax.set_ylabel("Reaction Rate", color=NAVY, fontsize=9.5)
    ax.set_ylim(0, 4.4)
    ax.legend(frameon=True, facecolor=BG, edgecolor=GRID, fontsize=8.5)
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_chem_electrochemistry(out: Path):
    fig, ax = new_figure("Electrochemistry: Daniell Galvanic Cell (Zn / Cu)",
                         r"$E^\circ_{cell} = E^\circ_{Cu^{2+}/Cu} - E^\circ_{Zn^{2+}/Zn} = 0.34 - (-0.76) = +1.10\ \mathrm{V}$  |  Nernst Eq.",
                         "Chemistry")
    schematic_axes(ax, (0, 10), (0, 6))
    # Two beakers
    box(ax, 0.7, 0.9, 3.2, 2.6, "", fc="#F0FDFA", ec=NAVY)
    box(ax, 6.1, 0.9, 3.2, 2.6, "", fc="#EFF6FF", ec=NAVY)
    # Electrodes
    box(ax, 1.5, 1.4, 0.65, 2.8, "Zn\n(-)", fc=SLATE, ec=NAVY, text_color="white", fontsize=8.8)
    box(ax, 7.85, 1.4, 0.65, 2.8, "Cu\n(+)", fc=AMBER, ec=NAVY, text_color="white", fontsize=8.8)
    # Salt bridge
    ax.plot([3.1, 3.1, 6.9, 6.9], [2.4, 4.25, 4.25, 2.4], color=TEAL_DARK, lw=8, solid_capstyle="round")
    ax.text(5.0, 4.48, "Salt Bridge (KCl / KNO3 agar)", ha="center", fontsize=8.5, fontweight="bold", color=TEAL_DARK)
    # External circuit + voltmeter
    ax.plot([1.82, 1.82, 8.17, 8.17], [4.2, 5.4, 5.4, 4.2], color=NAVY, lw=2.0)
    ax.add_patch(Circle((5.0, 5.4), 0.42, facecolor=BG, edgecolor=NAVY, lw=2, zorder=5))
    ax.text(5.0, 5.4, "1.10V", ha="center", va="center", fontsize=7.8, fontweight="bold", color=CORAL, zorder=6)
    arrow(ax, (2.6, 5.55), (4.2, 5.55), color=CORAL, lw=2.0)
    ax.text(3.4, 5.72, "e- flow", ha="center", fontsize=8.5, color=CORAL, fontweight="bold")
    ax.text(2.3, 1.15, "Anode (Oxidation):\n" + r"$\mathrm{Zn \rightarrow Zn^{2+} + 2e^-}$", ha="center", fontsize=8.2, color=NAVY, fontweight="bold")
    ax.text(7.7, 1.15, "Cathode (Reduction):\n" + r"$\mathrm{Cu^{2+} + 2e^- \rightarrow Cu}$", ha="center", fontsize=8.2, color=NAVY, fontweight="bold")
    box(ax, 1.2, 0.1, 7.6, 0.62, r"Nernst Equation at 298 K:  $E_{cell} = E^\circ_{cell} - \frac{0.0591}{n}\log Q$   |   $\Delta G^\circ = -nFE^\circ_{cell}$", fc=TEAL_SOFT, ec=TEAL, fontsize=8.4)
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_chem_kinetics(out: Path):
    fig, ax = new_figure("Chemical Kinetics: Arrhenius Energy Profile & Catalysis",
                         r"Arrhenius: $k = A e^{-E_a/RT}$  |  First-Order Half-Life: $t_{1/2} = \frac{0.693}{k}$ (independent of $[R]_0$)",
                         "Chemistry")
    clean_axes(ax)
    x = np.linspace(0, 10, 300)
    # Smooth reaction coordinate barrier
    base = 2.0 - 0.8 / (1 + np.exp(-(x - 5.2) * 1.4))
    uncat = base + 3.2 * np.exp(-((x - 4.8) / 1.5)**2)
    cat = base + 1.8 * np.exp(-((x - 4.8) / 1.5)**2)
    ax.plot(x, uncat, color=NAVY, lw=2.5, label=r"Uncatalyzed Path ($E_a$ higher)")
    ax.plot(x, cat, color=TEAL, lw=2.5, ls="--", label=r"Catalyzed Path ($E_a'$ lower, $\Delta H$ unchanged)")
    ax.axhline(2.0, color=SLATE, ls=":", lw=1.1)
    ax.axhline(1.2, color=SLATE, ls=":", lw=1.1)
    ax.annotate("", xy=(4.8, 4.9), xytext=(4.8, 2.0), arrowprops=dict(arrowstyle="<->", color=CORAL, lw=1.6))
    ax.text(5.05, 3.8, r"$E_a$", color=CORAL, fontsize=10, fontweight="bold")
    ax.annotate("", xy=(8.6, 2.0), xytext=(8.6, 1.2), arrowprops=dict(arrowstyle="<->", color=EMERALD, lw=1.6))
    ax.text(8.8, 1.55, r"$\Delta H < 0$", color=EMERALD, fontsize=9, fontweight="bold")
    ax.text(0.5, 2.2, "Reactants", fontweight="bold", color=NAVY, fontsize=9)
    ax.text(7.0, 0.85, "Products", fontweight="bold", color=NAVY, fontsize=9)
    ax.set_xlabel("Reaction Coordinate", color=NAVY, fontsize=9.5)
    ax.set_ylabel("Potential Energy (kJ/mol)", color=NAVY, fontsize=9.5)
    ax.set_ylim(0.5, 5.6)
    ax.legend(frameon=True, facecolor=BG, edgecolor=GRID, fontsize=8.3, loc="upper right")
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_chem_cft(out: Path):
    fig, ax = new_figure("Coordination Compounds: Octahedral Crystal Field Splitting",
                         r"$\Delta_o$ splitting: $e_g (+0.6\Delta_o)$ & $t_{2g} (-0.4\Delta_o)$  |  Tetrahedral: $\Delta_t = \frac{4}{9}\Delta_o$",
                         "Chemistry")
    schematic_axes(ax, (0, 10), (0, 6))
    # Free ion 5 d orbitals
    for i in range(5):
        ax.plot([0.6 + i * 0.42, 0.92 + i * 0.42], [3.0, 3.0], color=NAVY, lw=2.6)
    ax.text(1.6, 2.4, "Free Metal Ion\n5 Degenerate d-orbitals", ha="center", fontsize=8.4, color=NAVY, fontweight="bold")
    # Barycenter dashed line
    ax.plot([2.9, 9.2], [3.0, 3.0], color=SLATE, ls="--", lw=1.3)
    ax.text(3.7, 3.18, "Barycenter (Avg Energy)", fontsize=8.0, color=SLATE)
    # eg orbitals (upper)
    for i, lbl in enumerate([r"$d_{x^2-y^2}$", r"$d_{z^2}$"]):
        x0 = 6.2 + i * 1.1
        ax.plot([x0, x0 + 0.8], [4.75, 4.75], color=CORAL, lw=3.0)
        ax.text(x0 + 0.4, 5.05, lbl, ha="center", fontsize=8.5, color=CORAL, fontweight="bold")
    ax.text(8.5, 4.75, r"$e_g$ ($+0.6\Delta_o$)", va="center", fontsize=8.8, fontweight="bold", color=CORAL)
    # t2g orbitals (lower)
    for i, lbl in enumerate([r"$d_{xy}$", r"$d_{yz}$", r"$d_{xz}$"]):
        x0 = 5.6 + i * 0.95
        ax.plot([x0, x0 + 0.72], [1.75, 1.75], color=TEAL_DARK, lw=3.0)
        ax.text(x0 + 0.36, 1.32, lbl, ha="center", fontsize=8.5, color=TEAL_DARK, fontweight="bold")
    ax.text(8.5, 1.75, r"$t_{2g}$ ($-0.4\Delta_o$)", va="center", fontsize=8.8, fontweight="bold", color=TEAL_DARK)
    # Splitting bracket arrow
    arrow(ax, (5.2, 1.75), (5.2, 4.75), color=NAVY, lw=1.8, style="<|-|>")
    ax.text(4.85, 3.7, r"$\Delta_o$", ha="right", fontsize=11, fontweight="bold", color=NAVY)
    box(ax, 0.3, 0.15, 9.4, 0.82,
        r"Spectrochemical Series: $\mathrm{I^- < Br^- < Cl^- < F^- < H_2O < NH_3 < en < CN^- < CO}$  (Strong: $\Delta_o > P \Rightarrow$ Low Spin)",
        fc=TEAL_SOFT, ec=TEAL, fontsize=7.2)
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_chem_sn1_sn2(out: Path):
    fig, ax = new_figure("Haloalkanes: SN1 (Two-Step) vs SN2 (Concerted) Energy Profile",
                         r"SN1: Carbocation intermediate (3° > 2° > 1°, racemization)  |  SN2: Single TS (1° > 2° > 3°, Walden inversion)",
                         "Chemistry")
    clean_axes(ax)
    x = np.linspace(0, 10, 300)
    sn2 = 1.8 - 0.5 / (1 + np.exp(-(x - 5.0))) + 2.8 * np.exp(-((x - 5.0) / 1.4)**2)
    sn1 = 1.8 - 0.5 / (1 + np.exp(-(x - 5.0))) + 3.2 * np.exp(-((x - 3.3) / 1.0)**2) + 2.1 * np.exp(-((x - 7.0) / 0.9)**2)
    ax.plot(x, sn1, color=NAVY, lw=2.5, label=r"$\mathrm{S_N1}$: Rate = $k[\mathrm{RX}]$ (2 TS + Carbocation Int.)")
    ax.plot(x, sn2, color=TEAL, lw=2.5, ls="--", label=r"$\mathrm{S_N2}$: Rate = $k[\mathrm{RX}][\mathrm{Nu^-}]$ (1 TS, inversion)")
    ax.scatter([5.3], [sn1[np.argmin(np.abs(x - 5.3))]], color=CORAL, s=50, zorder=5)
    ax.annotate("Carbocation Intermediate\n(Planar sp2 -> Racemization)", xy=(5.3, 1.95), xytext=(5.6, 0.7),
                arrowprops=dict(arrowstyle="->", color=CORAL, lw=1.3), fontsize=8.2, fontweight="bold", color=CORAL)
    ax.set_xlabel("Reaction Progress", color=NAVY, fontsize=9.5)
    ax.set_ylabel("Free Energy G", color=NAVY, fontsize=9.5)
    ax.set_ylim(0.3, 5.5)
    ax.legend(frameon=True, facecolor=BG, edgecolor=GRID, fontsize=8.3, loc="upper right")
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_chem_benzene(out: Path):
    fig, ax = new_figure("Aromatic Hydrocarbons: Electrophilic Substitution Pathways",
                         r"Benzene undergoes EAS via Arenium (Sigma-Complex) intermediate to preserve $6\pi$ Huckel aromaticity",
                         "Chemistry")
    schematic_axes(ax, (0, 10), (0, 6))
    # Central hexagon (benzene)
    cx, cy, R = 5.0, 3.0, 0.95
    ang = np.linspace(0, 2 * np.pi, 7) + np.pi / 6
    ax.plot(cx + R * np.cos(ang), cy + R * np.sin(ang), color=NAVY, lw=2.6)
    ax.add_patch(Circle((cx, cy), 0.56, facecolor=TEAL_SOFT, edgecolor=TEAL_DARK, lw=1.8))
    ax.text(cx, cy, "C6H6", ha="center", va="center", fontweight="bold", color=NAVY, fontsize=9.5)
    rxns = [
        ((1.5, 4.9), "Nitration\nPh-NO2", "conc. HNO3\n+ H2SO4"),
        ((8.5, 4.9), "Halogenation\nPh-Cl / Ph-Br", "Cl2 / anhy.\nFeCl3"),
        ((1.5, 3.0), "Sulphonation\nPh-SO3H", "Oleum\n(SO3+H2SO4)"),
        ((8.5, 3.0), "Friedel-Crafts\nAlkylation (Ph-R)", "R-Cl /\nanhy. AlCl3"),
        ((1.5, 1.1), "Friedel-Crafts\nAcylation (Ph-COR)", "RCOCl /\nanhy. AlCl3"),
        ((8.5, 1.1), "Birch / Hydrogenation\nCyclohexane", "3 H2 / Ni,\n473 K"),
    ]
    for (tx, ty), lbl, reag in rxns:
        box(ax, tx - 1.35, ty - 0.55, 2.7, 1.1, lbl, fc=CARD_BG, ec=TEAL, fontsize=8.3)
        sx = cx - 1.05 if tx < cx else cx + 1.05
        ex = tx + 1.4 if tx < cx else tx - 1.4
        arrow(ax, (sx, cy + (ty - cy) * 0.25), (ex, ty), color=NAVY, lw=1.6)
        mx, my = (sx + ex) / 2, (cy + (ty - cy) * 0.25 + ty) / 2
        ax.text(mx, my + 0.25, reag, ha="center", va="center", fontsize=7.2, color=TEAL_DARK, fontweight="bold")
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_chem_carbonyls(out: Path):
    fig, ax = new_figure("Aldehydes, Ketones & Carboxylic Acids: High-Yield Reaction Map",
                         r"Nucleophilic Addition: Reactivity $\mathrm{HCHO > RCHO > R_2CO}$  |  Aldol ($\alpha$-H) vs Cannizzaro (no $\alpha$-H)",
                         "Chemistry")
    schematic_axes(ax, (0, 10), (0, 6))
    box(ax, 3.6, 2.45, 2.8, 1.1, "Carbonyl Group\nR-CH=O  /  R2C=O", fc=NAVY, ec=NAVY, text_color="white", fontsize=9.2)
    nodes = [
        (0.2, 4.5, 2.8, 1.1, "Aldol Condensation\ndil. NaOH -> alpha,beta-unsat."),
        (7.0, 4.5, 2.8, 1.1, "Cannizzaro Reaction\nconc. NaOH (no alpha-H)"),
        (0.2, 2.45, 2.8, 1.1, "Clemmensen / Wolff-Kishner\nC=O -> CH2 (Alkane)"),
        (7.0, 2.45, 2.8, 1.1, "Tollens' & Fehling's Test\nAldehyde -> Silver Mirror"),
        (0.2, 0.4, 2.8, 1.1, "Grignard Addition (RMgX)\n1°, 2°, 3° Alcohols"),
        (7.0, 0.4, 2.8, 1.1, "Haloform (I2 + NaOH)\nCH3CO- -> CHI3 (Yellow)"),
    ]
    for x, y, w, h, lbl in nodes:
        box(ax, x, y, w, h, lbl, fc=TEAL_SOFT, ec=TEAL_DARK, fontsize=8.0)
        sx = 3.6 if x < 3.6 else 6.4
        ex = x + w if x < 3.6 else x
        arrow(ax, (sx, 3.0), (ex, y + h / 2), color=NAVY, lw=1.6)
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_chem_colligative(out: Path):
    fig, ax = new_figure("Solutions: Vapour Pressure Lowering & Colligative Phase Shift",
                         r"$\Delta T_b = i K_b m$ (Elevation)  |  $\Delta T_f = i K_f m$ (Depression)  |  $\pi = i C R T$ (Osmotic)",
                         "Chemistry")
    clean_axes(ax)
    T = np.linspace(260, 390, 300)
    P_solv = np.exp(0.032 * (T - 373.15))
    P_soln = 0.78 * np.exp(0.032 * (T - 373.15))
    T_sub = np.linspace(240, 280, 100)
    P_solid = np.exp(0.065 * (T_sub - 273.15)) * 0.042
    ax.plot(T, P_solv, color=NAVY, lw=2.5, label="Pure Solvent Vapour Pressure")
    ax.plot(T, P_soln, color=TEAL, lw=2.5, ls="--", label="Non-Volatile Solute Solution")
    ax.axhline(1.0, color=CORAL, ls=":", lw=1.5, label="1 atm (Normal Boiling Point)")
    tb0 = 373.15
    tb = 373.15 - np.log(0.78) / 0.032
    ax.scatter([tb0, tb], [1.0, 1.0], color=CORAL, s=45, zorder=5)
    ax.annotate(r"$\Delta T_b = i K_b m$", xy=((tb0 + tb) / 2, 1.0), xytext=(325, 1.25),
                arrowprops=dict(arrowstyle="->", color=CORAL, lw=1.4), fontsize=9.2, fontweight="bold", color=CORAL)
    ax.set_xlabel("Temperature T (K)", color=NAVY, fontsize=9.5)
    ax.set_ylabel("Vapour Pressure P (atm)", color=NAVY, fontsize=9.5)
    ax.set_xlim(270, 392)
    ax.set_ylim(0, 1.6)
    ax.legend(frameon=True, facecolor=BG, edgecolor=GRID, fontsize=8.3, loc="upper left")
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_chem_biomolecules(out: Path):
    fig, ax = new_figure("Biomolecules: Peptide Bond, Carbohydrates & DNA Base Pairing",
                         r"Zwitterion at Isoelectric Point (pI)  |  Chargaff's Rule: $[A]=[T], [G]=[C]$",
                         "Chemistry")
    schematic_axes(ax, (0, 10), (0, 6))
    box(ax, 0.3, 3.6, 9.4, 2.0, "", fc=CARD_BG, ec=NAVY)
    ax.text(5.0, 5.25, "Peptide Linkage (-CO-NH-) Condensation (Partial Double Bond -> Planar)", ha="center", fontsize=9.2, fontweight="bold", color=NAVY)
    box(ax, 0.6, 3.9, 2.5, 1.0, "Amino Acid 1\nH2N-CHR1-COOH", fc=TEAL_SOFT, ec=TEAL, fontsize=8.3)
    ax.text(3.35, 4.4, "+", fontsize=13, fontweight="bold", color=NAVY, ha="center")
    box(ax, 3.6, 3.9, 2.5, 1.0, "Amino Acid 2\nH2N-CHR2-COOH", fc=TEAL_SOFT, ec=TEAL, fontsize=8.3)
    arrow(ax, (6.2, 4.4), (7.1, 4.4), color=CORAL, lw=2.0)
    ax.text(6.65, 4.65, "-H2O", ha="center", fontsize=8, color=CORAL, fontweight="bold")
    box(ax, 7.2, 3.9, 2.3, 1.0, "Dipeptide\n...-CO-NH-...", fc=NAVY, ec=NAVY, text_color="white", fontsize=8.4)
    # Bottom 3 cards
    box(ax, 0.3, 0.4, 2.95, 2.8, "Carbohydrates\n\nGlucose: Aldohexose\nFructose: Ketohexose\nSucrose: Non-reducing\n(alpha-1,2-glycosidic)", fc=TEAL_SOFT, ec=TEAL, fontsize=8.1)
    box(ax, 3.52, 0.4, 2.95, 2.8, "Protein Structure\n\n1°: Amino acid sequence\n2°: alpha-helix / beta-sheet\n(H-bonds)\n3°: Disulphide & ionic\nDenaturation keeps 1°", fc=CARD_BG, ec=NAVY, fontsize=8.1)
    box(ax, 6.75, 0.4, 2.95, 2.8, "Nucleic Acids\n\nDNA: Deoxyribose\nA = T (2 H-bonds)\nG ≡ C (3 H-bonds)\nRNA: Ribose + Uracil", fc=TEAL_SOFT, ec=TEAL_DARK, fontsize=8.1)
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_chem_thermochem(out: Path):
    fig, ax = new_figure("Chemical Thermodynamics: Hess's Law & Gibbs Spontaneity",
                         r"$\Delta G = \Delta H - T\Delta S$  |  Spontaneous when $\Delta G < 0$  |  $\Delta H = \Delta U + \Delta n_g RT$",
                         "Chemistry")
    schematic_axes(ax, (0, 10), (0, 6))
    # 2x2 spontaneity matrix
    cells = [
        (0.5, 3.1, r"$\Delta H < 0, \Delta S > 0$" + "\n\nALWAYS Spontaneous\n" + r"($\Delta G < 0$ at all $T$)", TEAL_SOFT, TEAL_DARK),
        (5.2, 3.1, r"$\Delta H < 0, \Delta S < 0$" + "\n\nSpontaneous at LOW T\n" + r"($T < \Delta H / \Delta S$)", CARD_BG, NAVY),
        (0.5, 0.4, r"$\Delta H > 0, \Delta S > 0$" + "\n\nSpontaneous at HIGH T\n" + r"($T > \Delta H / \Delta S$)", CARD_BG, NAVY),
        (5.2, 0.4, r"$\Delta H > 0, \Delta S < 0$" + "\n\nNEVER Spontaneous\n" + r"($\Delta G > 0$ at all $T$)", "#FEF2F2", CORAL),
    ]
    for x, y, txt, fc, ec in cells:
        box(ax, x, y, 4.3, 2.35, txt, fc=fc, ec=ec, fontsize=8.8)
    fig.savefig(out, dpi=150)
    plt.close(fig)


# =====================================================================
# MATHEMATICS DIAGRAMS (12)
# =====================================================================

def draw_math_venn(out: Path):
    fig, ax = new_figure("Sets, Relations & Functions: Venn Diagram & De Morgan's Laws",
                         r"$n(A \cup B) = n(A) + n(B) - n(A \cap B)$  |  $(A \cup B)' = A' \cap B'$  |  $(A \cap B)' = A' \cup B'$",
                         "Mathematics")
    schematic_axes(ax, (0, 10), (0, 6))
    box(ax, 0.4, 0.4, 9.2, 5.2, "", fc=CARD_BG, ec=NAVY)
    ax.text(9.1, 5.25, "U (Universal Set)", ha="right", fontsize=9, fontweight="bold", color=NAVY)
    c1 = Circle((3.9, 3.1), 1.65, facecolor=TEAL, edgecolor=NAVY, alpha=0.25, lw=2.2)
    c2 = Circle((6.1, 3.1), 1.65, facecolor=INDIGO, edgecolor=NAVY, alpha=0.22, lw=2.2)
    ax.add_patch(c1)
    ax.add_patch(c2)
    ax.text(2.9, 3.1, "A - B\nOnly A", ha="center", va="center", fontweight="bold", color=NAVY, fontsize=9.5)
    ax.text(5.0, 3.1, r"$A \cap B$" + "\nBoth", ha="center", va="center", fontweight="bold", color=NAVY, fontsize=9.5)
    ax.text(7.1, 3.1, "B - A\nOnly B", ha="center", va="center", fontweight="bold", color=NAVY, fontsize=9.5)
    ax.text(5.0, 0.9, r"Bijection (One-One + Onto) $\Leftrightarrow$ Invertible Function  |  Number of subsets of set with $n$ elements $= 2^n$",
            ha="center", fontsize=8.5, fontweight="bold", color=TEAL_DARK)
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_math_trig(out: Path):
    fig, ax = new_figure("Trigonometric Functions: Sine, Cosine & ASTC Quadrant Rule",
                         r"$\sin^2 x + \cos^2 x = 1$  |  $\sin 2x = 2\sin x\cos x$  |  $\cos 2x = \cos^2 x - \sin^2 x$",
                         "Mathematics")
    clean_axes(ax)
    x = np.linspace(0, 2 * np.pi, 300)
    ax.plot(x, np.sin(x), color=TEAL, lw=2.5, label=r"$y = \sin x$ (Range $[-1, 1]$, Period $2\pi$)")
    ax.plot(x, np.cos(x), color=NAVY, lw=2.5, ls="--", label=r"$y = \cos x$ (Range $[-1, 1]$, Period $2\pi$)")
    ax.axhline(0, color=SLATE, lw=1.0)
    for qx, ql in [(np.pi / 4, "Q1: All (+)"), (3 * np.pi / 4, "Q2: Sin (+)"),
                   (5 * np.pi / 4, "Q3: Tan (+)"), (7 * np.pi / 4, "Q4: Cos (+)")]:
        ax.text(qx, 1.18, ql, ha="center", fontsize=8.4, fontweight="bold", color=TEAL_DARK,
                bbox=dict(fc=TEAL_SOFT, ec=TEAL, boxstyle="round,pad=0.2"))
    for v in [np.pi / 2, np.pi, 3 * np.pi / 2]:
        ax.axvline(v, color=GRID, ls=":", lw=1.2)
    ax.set_xticks([0, np.pi / 2, np.pi, 3 * np.pi / 2, 2 * np.pi])
    ax.set_xticklabels(["0", r"$\pi/2$", r"$\pi$", r"$3\pi/2$", r"$2\pi$"])
    ax.set_ylim(-1.3, 1.45)
    ax.set_xlabel("Angle x (radians)", color=NAVY, fontsize=9.5)
    ax.set_ylabel("Function Value", color=NAVY, fontsize=9.5)
    ax.legend(frameon=True, facecolor=BG, edgecolor=GRID, fontsize=8.3, loc="lower left")
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_math_complex(out: Path):
    fig, ax = new_figure("Complex Numbers: Argand Plane, Modulus & Euler Polar Form",
                         r"$z = x + iy = r(\cos\theta + i\sin\theta) = re^{i\theta}$  |  De Moivre: $(\cos\theta + i\sin\theta)^n = \cos n\theta + i\sin n\theta$",
                         "Mathematics")
    clean_axes(ax)
    ax.axhline(0, color=NAVY, lw=1.3)
    ax.axvline(0, color=NAVY, lw=1.3)
    x0, y0 = 3.0, 2.2
    ax.annotate("", xy=(x0, y0), xytext=(0, 0), arrowprops=dict(arrowstyle="->", color=TEAL_DARK, lw=2.5))
    ax.annotate("", xy=(x0, -y0), xytext=(0, 0), arrowprops=dict(arrowstyle="->", color=CORAL, lw=2.0, ls="--"))
    ax.plot([x0, x0], [-y0, y0], color=SLATE, ls=":", lw=1.3)
    ax.scatter([x0, x0], [y0, -y0], color=[TEAL_DARK, CORAL], s=50, zorder=5)
    ax.text(x0 + 0.15, y0 + 0.1, r"$z = x + iy$ ($|z|=r, \arg=\theta$)", fontsize=9, fontweight="bold", color=NAVY)
    ax.text(x0 + 0.15, -y0 - 0.15, r"$\bar{z} = x - iy$ (Conjugate)", fontsize=9, fontweight="bold", color=CORAL)
    ax.add_patch(Arc((0, 0), 1.8, 1.8, angle=0, theta1=0, theta2=np.degrees(np.arctan2(y0, x0)), color=AMBER, lw=2.0))
    ax.text(1.05, 0.35, r"$\theta$", fontsize=11, fontweight="bold", color=AMBER)
    # Cube roots of unity circle
    th = np.linspace(0, 2 * np.pi, 100)
    ax.plot(np.cos(th), np.sin(th), color=INDIGO, ls=":", lw=1.2, label=r"Unit Circle $|z|=1$ (Roots of Unity)")
    ax.set_xlim(-2.0, 5.2)
    ax.set_ylim(-3.0, 3.2)
    ax.set_xlabel("Real Axis Re(z)", color=NAVY, fontsize=9.5)
    ax.set_ylabel("Imaginary Axis Im(z)", color=NAVY, fontsize=9.5)
    ax.legend(frameon=True, facecolor=BG, edgecolor=GRID, fontsize=8.3, loc="upper left")
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_math_conics(out: Path):
    fig, ax = new_figure("Conic Sections: Parabola, Ellipse & Hyperbola Comparison",
                         r"Eccentricity: Circle $e=0$ | Parabola $e=1$ | Ellipse $0<e<1$ | Hyperbola $e>1$",
                         "Mathematics")
    clean_axes(ax)
    # Ellipse: x^2/9 + y^2/4 = 1
    t = np.linspace(0, 2 * np.pi, 250)
    ax.plot(3 * np.cos(t), 2 * np.sin(t), color=TEAL, lw=2.5, label=r"Ellipse: $\frac{x^2}{a^2}+\frac{y^2}{b^2}=1$ ($e<1$)")
    # Parabola: y^2 = 4x (shifted or centered)
    yp = np.linspace(-3.2, 3.2, 200)
    ax.plot(yp**2 / 4.0, yp, color=NAVY, lw=2.4, label=r"Parabola: $y^2 = 4ax$ ($e=1$)")
    # Hyperbola: x^2/2.25 - y^2/2.25 = 1
    yh = np.linspace(-2.8, 2.8, 200)
    xh = np.sqrt(2.25 * (1 + yh**2 / 2.25))
    ax.plot(xh, yh, color=CORAL, lw=2.2, ls="--", label=r"Hyperbola: $\frac{x^2}{a^2}-\frac{y^2}{b^2}=1$ ($e>1$)")
    ax.plot(-xh, yh, color=CORAL, lw=2.2, ls="--")
    ax.axhline(0, color=SLATE, lw=1.0)
    ax.axvline(0, color=SLATE, lw=1.0)
    ax.scatter([1.0], [0.0], color=NAVY, s=45, zorder=5)
    ax.text(1.1, 0.25, "Focus (a, 0)", fontsize=8.3, fontweight="bold", color=NAVY)
    ax.set_xlim(-4.5, 4.5)
    ax.set_ylim(-3.3, 3.3)
    ax.set_xlabel("x-axis", color=NAVY, fontsize=9.5)
    ax.set_ylabel("y-axis", color=NAVY, fontsize=9.5)
    ax.legend(frameon=True, facecolor=BG, edgecolor=GRID, fontsize=8.2, loc="upper left")
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_math_limits(out: Path):
    fig, ax = new_figure("Limits, Continuity & Standard Trigonometric Limits",
                         r"$\lim_{x\to 0}\frac{\sin x}{x} = 1$  |  $\lim_{x\to 0}\frac{e^x - 1}{x} = 1$  |  L'Hopital's Rule for $0/0, \infty/\infty$",
                         "Mathematics")
    clean_axes(ax)
    x = np.linspace(-10, 10, 500)
    y = np.sinc(x / np.pi)
    ax.plot(x, y, color=TEAL, lw=2.6, label=r"$f(x) = \frac{\sin x}{x}$")
    ax.scatter([0], [1], facecolor=BG, edgecolor=CORAL, s=80, lw=2.3, zorder=6, label=r"Removable Discontinuity at $x=0$, Limit $= 1$")
    ax.axhline(0, color=NAVY, lw=1.1)
    ax.axvline(0, color=NAVY, lw=1.1)
    ax.annotate(r"LHL = RHL = 1 as $x \to 0$", xy=(0.1, 1.0), xytext=(2.2, 0.85),
                arrowprops=dict(arrowstyle="->", color=CORAL, lw=1.4), fontsize=9, fontweight="bold", color=NAVY)
    ax.set_xlabel("x (radians)", color=NAVY, fontsize=9.5)
    ax.set_ylabel("f(x)", color=NAVY, fontsize=9.5)
    ax.set_ylim(-0.35, 1.25)
    ax.legend(frameon=True, facecolor=BG, edgecolor=GRID, fontsize=8.3, loc="lower right")
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_math_aod(out: Path):
    fig, ax = new_figure("Application of Derivatives: Local Maxima, Minima & Inflection",
                         r"Critical Point: $f'(c)=0$  |  Local Max: $f''(c)<0$  |  Local Min: $f''(c)>0$  |  Inflection: $f''(c)=0$",
                         "Mathematics")
    clean_axes(ax)
    x = np.linspace(-2.2, 2.2, 300)
    y = x**3 - 3 * x
    ax.plot(x, y, color=NAVY, lw=2.6, label=r"$f(x) = x^3 - 3x$")
    ax.scatter([-1, 0, 1], [2, 0, -2], color=[TEAL_DARK, AMBER, CORAL], s=65, zorder=6)
    ax.plot([-1.55, -0.45], [2, 2], color=TEAL_DARK, lw=2.0, ls="--")
    ax.plot([0.45, 1.55], [-2, -2], color=CORAL, lw=2.0, ls="--")
    ax.annotate("Local Maximum (-1, 2)\nf'(-1)=0, f''(-1)=-6 < 0", xy=(-1, 2), xytext=(-2.1, 3.0),
                arrowprops=dict(arrowstyle="->", color=TEAL_DARK, lw=1.4), fontsize=8.3, fontweight="bold", color=TEAL_DARK)
    ax.annotate("Local Minimum (1, -2)\nf'(1)=0, f''(1)=+6 > 0", xy=(1, -2), xytext=(0.45, -3.7),
                arrowprops=dict(arrowstyle="->", color=CORAL, lw=1.4), fontsize=8.3, fontweight="bold", color=CORAL)
    ax.annotate("Inflection Point (0, 0)\nf''(0) = 0", xy=(0, 0), xytext=(0.65, 1.2),
                arrowprops=dict(arrowstyle="->", color=AMBER, lw=1.4), fontsize=8.3, fontweight="bold", color=NAVY)
    ax.axhline(0, color=SLATE, lw=0.9)
    ax.axvline(0, color=SLATE, lw=0.9)
    ax.set_ylim(-4.5, 4.5)
    ax.set_xlabel("x", color=NAVY, fontsize=9.5)
    ax.set_ylabel("f(x)", color=NAVY, fontsize=9.5)
    ax.legend(frameon=True, facecolor=BG, edgecolor=GRID, fontsize=8.5, loc="upper left")
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_math_integrals(out: Path):
    fig, ax = new_figure("Definite Integrals: Area Under Curve & King's Property",
                         r"$\int_a^b f(x)\,dx = F(b) - F(a)$  |  King's Property: $\int_a^b f(x)\,dx = \int_a^b f(a+b-x)\,dx$",
                         "Mathematics")
    clean_axes(ax)
    x = np.linspace(0, 4.5, 300)
    y = 0.25 * x**2 + 0.6 * np.sin(x) + 1.0
    ax.plot(x, y, color=NAVY, lw=2.5, label=r"$y = f(x)$")
    xs = np.linspace(0.8, 3.6, 200)
    ys = 0.25 * xs**2 + 0.6 * np.sin(xs) + 1.0
    ax.fill_between(xs, 0, ys, color=TEAL_SOFT, edgecolor=TEAL, alpha=0.85, label=r"Definite Integral Area $\int_a^b f(x)\,dx$")
    # Riemann strips
    xr = np.linspace(0.8, 3.6, 9)
    dx = xr[1] - xr[0]
    for xi in xr[:-1]:
        yi = 0.25 * xi**2 + 0.6 * np.sin(xi) + 1.0
        ax.add_patch(patches.Rectangle((xi, 0), dx, yi, facecolor="none", edgecolor=TEAL_DARK, lw=1.0, ls="--"))
    ax.text(2.2, 1.0, r"Area $= \lim_{n\to\infty}\sum f(x_i)\Delta x$", ha="center", fontsize=9.2, fontweight="bold", color=NAVY,
            bbox=dict(fc=BG, ec=TEAL, boxstyle="round,pad=0.3"))
    ax.set_xlabel("x (limits from a = 0.8 to b = 3.6)", color=NAVY, fontsize=9.5)
    ax.set_ylabel("f(x)", color=NAVY, fontsize=9.5)
    ax.set_ylim(0, 5.5)
    ax.legend(frameon=True, facecolor=BG, edgecolor=GRID, fontsize=8.3, loc="upper left")
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_math_3d_geometry(out: Path):
    fig, ax = new_figure("3D Geometry: Direction Cosines, Lines & Shortest Distance",
                         r"$l^2 + m^2 + n^2 = 1$  |  Skew Lines Distance: $d = \frac{|(\vec{a}_2-\vec{a}_1)\cdot(\vec{b}_1\times\vec{b}_2)|}{|\vec{b}_1\times\vec{b}_2|}$",
                         "Mathematics")
    schematic_axes(ax, (0, 10), (0, 6))
    O = (3.5, 2.2)
    # 3D isometric axes
    arrow(ax, O, (3.5, 5.5), color=NAVY, lw=2.0); ax.text(3.65, 5.4, "Z", fontweight="bold", color=NAVY)
    arrow(ax, O, (8.2, 2.2), color=NAVY, lw=2.0); ax.text(8.3, 2.2, "Y", fontweight="bold", color=NAVY)
    arrow(ax, O, (1.1, 0.7), color=NAVY, lw=2.0); ax.text(0.85, 0.65, "X", fontweight="bold", color=NAVY)
    # Position vector OP
    P = (6.3, 4.4)
    arrow(ax, O, P, color=TEAL_DARK, lw=2.6)
    ax.scatter([P[0]], [P[1]], color=CORAL, s=55, zorder=5)
    ax.text(6.45, 4.45, r"$P(x, y, z)$" + "\n" + r"$\vec{r} = x\hat{i}+y\hat{j}+z\hat{k}$", fontsize=8.8, fontweight="bold", color=NAVY)
    ax.plot([P[0], P[0]], [P[1], 1.7], color=SLATE, ls=":", lw=1.2)
    ax.plot([O[0], P[0]], [O[1], 1.7], color=SLATE, ls=":", lw=1.2)
    box(ax, 0.25, 3.6, 2.8, 2.1, "Direction Cosines\n" + r"$l=\cos\alpha, m=\cos\beta, n=\cos\gamma$" + "\n\nAngle between lines:\n" + r"$\cos\theta = |l_1 l_2+m_1 m_2+n_1 n_2|$", fc=TEAL_SOFT, ec=TEAL, fontsize=7.9)
    box(ax, 6.2, 0.3, 3.55, 1.35, "Line Equation:\n" + r"$\frac{x-x_1}{a} = \frac{y-y_1}{b} = \frac{z-z_1}{c}$" + "\nVector: " + r"$\vec{r} = \vec{a} + \lambda\vec{b}$", fc=CARD_BG, ec=NAVY, fontsize=8.2)
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_math_vectors(out: Path):
    fig, ax = new_figure("Vector Algebra: Dot Product, Cross Product & Area",
                         r"$\vec{a}\cdot\vec{b} = ab\cos\theta$ (Scalar)  |  $|\vec{a}\times\vec{b}| = ab\sin\theta$ (Parallelogram Area)",
                         "Mathematics")
    schematic_axes(ax, (0, 10), (0, 6))
    O = (2.2, 1.4)
    A = (6.4, 1.4)
    B = (3.8, 3.4)
    C = (8.0, 3.4)
    # Parallelogram
    ax.add_patch(Polygon([O, A, C, B], closed=True, facecolor=TEAL_SOFT, edgecolor=TEAL, lw=1.4, alpha=0.8))
    arrow(ax, O, A, color=NAVY, lw=2.6); ax.text(4.5, 1.0, r"$\vec{a}$", fontsize=11, fontweight="bold", color=NAVY)
    arrow(ax, O, B, color=TEAL_DARK, lw=2.6); ax.text(2.6, 2.55, r"$\vec{b}$", fontsize=11, fontweight="bold", color=TEAL_DARK)
    arrow(ax, O, (2.2, 5.2), color=CORAL, lw=2.8)
    ax.text(2.45, 4.95, r"$\vec{a} \times \vec{b} = (ab\sin\theta)\hat{n}$" + "\n(Perpendicular to plane)", fontsize=8.8, fontweight="bold", color=CORAL)
    ax.text(5.1, 2.4, "Parallelogram Area\n" + r"$= |\vec{a} \times \vec{b}|$", ha="center", va="center", fontsize=9.2, fontweight="bold", color=NAVY)
    box(ax, 6.2, 4.1, 3.5, 1.55, "Key Vector Identities:\n" + r"Triangle Area $= \frac{1}{2}|\vec{a}\times\vec{b}|$" + "\n" + r"Projection of $\vec{a}$ on $\vec{b} = \frac{\vec{a}\cdot\vec{b}}{|\vec{b}|}$", fc=CARD_BG, ec=NAVY, fontsize=8.2)
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_math_matrices(out: Path):
    fig, ax = new_figure("Matrices & Determinants: Inverse, Adjoint & Cramer's Rules",
                         r"$A^{-1} = \frac{\mathrm{adj}(A)}{|A|}$ (for $|A|\neq 0$)  |  $|\mathrm{adj}(A)| = |A|^{n-1}$  |  $(AB)^{-1} = B^{-1}A^{-1}$",
                         "Mathematics")
    schematic_axes(ax, (0, 10), (0, 6))
    box(ax, 0.35, 3.3, 4.4, 2.3, "System of Linear Equations:  A X = B\n\n" +
        r"1) $|A| \neq 0 \Rightarrow$ Unique Solution $X = A^{-1}B$" + "\n" +
        r"2) $|A| = 0, (\mathrm{adj}\ A)B = O \Rightarrow$ Infinite / No Sol." + "\n" +
        r"3) $|A| = 0, (\mathrm{adj}\ A)B \neq O \Rightarrow$ Inconsistent", fc=TEAL_SOFT, ec=TEAL, fontsize=8.2)
    box(ax, 5.2, 3.3, 4.45, 2.3, "High-Yield Determinant Identities (n x n)\n\n" +
        r"$|kA| = k^n |A|$" + "\n" +
        r"$|A \cdot \mathrm{adj}(A)| = |A|^n$" + "\n" +
        r"$|\mathrm{adj}(\mathrm{adj}\ A)| = |A|^{(n-1)^2}$", fc=CARD_BG, ec=NAVY, fontsize=8.4)
    box(ax, 0.35, 0.45, 9.3, 2.35, "Special Matrices Quick Check:\n\n" +
        r"Symmetric: $A^T = A$   |   Skew-Symmetric: $A^T = -A$ (Odd order $\Rightarrow |A|=0$, diagonal $= 0$)" + "\n" +
        r"Orthogonal: $A A^T = I$ ($|A| = \pm 1$)   |   Idempotent: $A^2 = A$   |   Involutory: $A^2 = I$", fc=BG, ec=TEAL_DARK, fontsize=8.3)
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_math_probability(out: Path):
    fig, ax = new_figure("Probability: Bayes' Theorem & Binomial / Normal Distributions",
                         r"$P(E_i|A) = \frac{P(E_i)P(A|E_i)}{\sum P(E_j)P(A|E_j)}$  |  Binomial: Mean $= np$, Variance $= npq$",
                         "Mathematics")
    clean_axes(ax)
    k = np.arange(0, 17)
    from math import comb
    n = 16
    for p, col, lbl in [(0.25, SLATE, "Binomial (n=16, p=0.25, Mean=4)"),
                        (0.50, TEAL, "Binomial (n=16, p=0.50, Mean=8)"),
                        (0.75, NAVY, "Binomial (n=16, p=0.75, Mean=12)")]:
        pmf = [comb(n, int(ki)) * (p**ki) * ((1 - p)**(n - ki)) for ki in k]
        ax.plot(k, pmf, marker="o", color=col, lw=2.2, markersize=5.5, label=lbl)
    ax.set_xlabel("Number of Successes (k)", color=NAVY, fontsize=9.5)
    ax.set_ylabel("Probability P(X = k)", color=NAVY, fontsize=9.5)
    ax.set_ylim(0, 0.28)
    ax.legend(frameon=True, facecolor=BG, edgecolor=GRID, fontsize=8.3)
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_math_lpp(out: Path):
    fig, ax = new_figure("Linear Programming: Feasible Region & Corner Point Method",
                         r"Maximize $Z = 3x + 4y$ subject to $x + y \leq 4$, $x \geq 0$, $y \geq 0$ — Optimum lies at a vertex!",
                         "Mathematics")
    clean_axes(ax)
    x = np.linspace(0, 5, 200)
    ax.plot(x, 4 - x, color=NAVY, lw=2.4, label=r"$x + y = 4$")
    ax.plot(x, (6 - x) / 2.0, color=TEAL_DARK, lw=2.4, label=r"$x + 2y = 6$")
    # Feasible polygon vertices: (0,0), (4,0), (2,2), (0,3)
    poly = Polygon([[0, 0], [4, 0], [2, 2], [0, 3]], closed=True, facecolor=TEAL_SOFT, edgecolor=TEAL, alpha=0.78)
    ax.add_patch(poly)
    verts = [(0, 0, "O(0,0)\nZ=0"), (4, 0, "A(4,0)\nZ=12"), (2, 2, "B(2,2)\nZ=14 (MAX)"), (0, 3, "C(0,3)\nZ=12")]
    for vx, vy, txt in verts:
        ax.scatter([vx], [vy], color=CORAL if vx == 2 else NAVY, s=60, zorder=6)
        ax.text(vx + 0.12, vy + 0.15, txt, fontsize=8.3, fontweight="bold", color=CORAL if vx == 2 else NAVY)
    ax.text(1.1, 1.0, "Bounded\nFeasible Region", ha="center", fontweight="bold", color=TEAL_DARK, fontsize=9.2)
    ax.set_xlim(-0.3, 5.0)
    ax.set_ylim(-0.3, 4.5)
    ax.set_xlabel("Decision Variable x", color=NAVY, fontsize=9.5)
    ax.set_ylabel("Decision Variable y", color=NAVY, fontsize=9.5)
    ax.legend(frameon=True, facecolor=BG, edgecolor=GRID, fontsize=8.5, loc="upper right")
    fig.savefig(out, dpi=150)
    plt.close(fig)


# =====================================================================
# BIOLOGY DIAGRAMS (13)
# =====================================================================

def draw_bio_cell(out: Path):
    fig, ax = new_figure("Cell: The Unit of Life — Eukaryotic Cell Organelle Architecture",
                         "Double-membrane organelles: Nucleus, Mitochondria, Chloroplast (semi-autonomous with 70S ribosomes & circular DNA)",
                         "Biology")
    schematic_axes(ax, (0, 10), (0, 6))
    # Outer cell membrane
    ax.add_patch(FancyBboxPatch((0.5, 0.4), 9.0, 5.2, boxstyle="round,pad=0.1,rounding_size=0.8",
                                facecolor="#F8FAFC", edgecolor=NAVY, lw=2.5))
    # Nucleus
    ax.add_patch(Circle((3.0, 3.1), 1.35, facecolor=TEAL_SOFT, edgecolor=NAVY, lw=2.2))
    ax.add_patch(Circle((3.0, 3.1), 0.5, facecolor=NAVY, edgecolor=NAVY, lw=1.2))
    ax.text(3.0, 3.1, "Nucleolus", color="white", ha="center", va="center", fontsize=7.5, fontweight="bold")
    ax.text(3.0, 2.15, "Nucleus (DNA)", ha="center", fontsize=8.4, fontweight="bold", color=NAVY)
    # Organelles
    box(ax, 5.2, 4.0, 2.1, 1.0, "Mitochondria\nATP Powerhouse", fc="#FEF3C7", ec=AMBER, fontsize=8.2)
    box(ax, 7.5, 4.0, 1.75, 1.0, "80S Ribosomes\nProtein Synth.", fc=TEAL_SOFT, ec=TEAL, fontsize=7.8)
    box(ax, 5.2, 2.45, 2.1, 1.0, "Golgi Apparatus\nPackaging & Glycosyl.", fc=CARD_BG, ec=INDIGO, fontsize=7.8)
    box(ax, 7.5, 2.45, 1.75, 1.0, "Lysosomes\nHydrolytic Enz.", fc="#FEF2F2", ec=CORAL, fontsize=7.8)
    box(ax, 5.2, 0.9, 4.05, 1.0, "Endoplasmic Reticulum: RER (Proteins) & SER (Lipids / Steroids)", fc=TEAL_SOFT, ec=TEAL_DARK, fontsize=8.0)
    ax.text(2.4, 0.85, "Plasma Membrane:\nFluid Mosaic Model\n(Singer & Nicolson)", ha="center", fontsize=7.9, color=SLATE, fontweight="bold")
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_bio_cell_division(out: Path):
    fig, ax = new_figure("Cell Cycle: Mitosis (Equational) vs Meiosis (Reductional)",
                         "Interphase: G1 -> S (DNA doubles 2C to 4C, chromosome 2n stays same) -> G2 -> M Phase",
                         "Biology")
    schematic_axes(ax, (0, 10), (0, 6))
    # Mitosis row
    box(ax, 0.3, 3.6, 1.6, 1.8, "Parent Cell\n2n (2C)", fc=NAVY, ec=NAVY, text_color="white", fontsize=8.5)
    arrow(ax, (2.0, 4.5), (2.7, 4.5), color=TEAL_DARK, lw=2.0)
    box(ax, 2.8, 3.6, 2.3, 1.8, "S-Phase -> Mitosis\nPro-Meta-Ana-Telo\n(No Crossing Over)", fc=TEAL_SOFT, ec=TEAL, fontsize=8.1)
    arrow(ax, (5.2, 4.5), (6.0, 4.5), color=TEAL_DARK, lw=2.0)
    box(ax, 6.1, 3.6, 3.5, 1.8, "2 Identical Daughter Cells\n2n (2C)  +  2n (2C)\nEquational Division", fc=CARD_BG, ec=TEAL_DARK, fontsize=8.4)
    # Meiosis row
    box(ax, 0.3, 0.7, 1.6, 2.0, "Meiocyte\n2n (2C)", fc=NAVY, ec=NAVY, text_color="white", fontsize=8.5)
    arrow(ax, (2.0, 1.7), (2.7, 1.7), color=CORAL, lw=2.0)
    box(ax, 2.8, 0.7, 2.5, 2.0, "Meiosis I (Reductional)\nPachytene Crossing Over\nHomologs Separate -> n", fc="#FEF2F2", ec=CORAL, fontsize=7.9)
    arrow(ax, (5.4, 1.7), (6.0, 1.7), color=CORAL, lw=2.0)
    box(ax, 6.1, 0.7, 3.5, 2.0, "Meiosis II -> 4 Haploid Gametes\nn + n + n + n (Genetically Varied)\nSister Chromatids Split", fc=CARD_BG, ec=NAVY, fontsize=8.1)
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_bio_photosynthesis(out: Path):
    fig, ax = new_figure("Photosynthesis: Light Reaction (Z-Scheme) & Calvin Cycle (C3)",
                         "1 Glucose requires 6 CO2 + 18 ATP + 12 NADPH  |  C4 Plants (Kranz Anatomy) avoid Photorespiration",
                         "Biology")
    schematic_axes(ax, (0, 10), (0, 6))
    box(ax, 0.3, 0.6, 4.4, 4.8, "", fc=TEAL_SOFT, ec=TEAL_DARK)
    ax.text(2.5, 5.1, "LIGHT REACTION (Thylakoid)", ha="center", fontweight="bold", color=TEAL_DARK, fontsize=9.2)
    box(ax, 0.6, 3.5, 1.7, 1.0, "PS II (P680)\nPhotolysis H2O\n-> O2 + H+", fc=BG, ec=NAVY, fontsize=7.7)
    arrow(ax, (2.35, 4.0), (2.8, 4.0), color=NAVY, lw=1.8)
    box(ax, 2.85, 3.5, 1.6, 1.0, "Cyt b6f\nProton Pump\n-> ATP", fc=BG, ec=AMBER, fontsize=7.7)
    arrow(ax, (3.65, 3.45), (3.65, 2.55), color=NAVY, lw=1.8)
    box(ax, 2.4, 1.4, 2.05, 1.05, "PS I (P700)\nNADP+ -> NADPH", fc=NAVY, ec=NAVY, text_color="white", fontsize=8.0)
    ax.text(1.4, 1.85, "Non-Cyclic:\nATP + NADPH\n+ O2", ha="center", fontsize=7.8, color=NAVY, fontweight="bold")
    # Transfer arrows
    arrow(ax, (4.75, 3.7), (5.45, 3.7), color=CORAL, lw=2.2)
    ax.text(5.1, 4.05, "ATP\nNADPH", ha="center", fontsize=7.8, color=CORAL, fontweight="bold")
    # Calvin Cycle
    box(ax, 5.5, 0.6, 4.2, 4.8, "", fc=CARD_BG, ec=NAVY)
    ax.text(7.6, 5.1, "CALVIN CYCLE (Stroma)", ha="center", fontweight="bold", color=NAVY, fontsize=9.2)
    box(ax, 5.9, 3.6, 3.4, 0.95, "1. Carboxylation (RuBisCO)\nCO2 + RuBP(5C) -> 2 PGA(3C)", fc=BG, ec=TEAL, fontsize=7.8)
    box(ax, 5.9, 2.3, 3.4, 0.95, "2. Reduction\nUses 2 ATP + 2 NADPH -> Triose-P", fc=BG, ec=TEAL, fontsize=7.8)
    box(ax, 5.9, 1.0, 3.4, 0.95, "3. Regeneration of RuBP\nUses 1 ATP per CO2 fixed", fc=BG, ec=TEAL, fontsize=7.8)
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_bio_respiration(out: Path):
    fig, ax = new_figure("Cellular Respiration: Glycolysis, Krebs Cycle & ETC ATP Yield",
                         "Complete aerobic oxidation of 1 Glucose yields 38 ATP (net)  |  RQ: Carbs = 1.0, Fats = 0.7, Proteins = 0.9",
                         "Biology")
    schematic_axes(ax, (0, 10), (0, 6))
    stages = [
        (0.3, "1. Glycolysis\n(Cytoplasm)", "Glucose (6C)\n-> 2 Pyruvate (3C)\n\nNet: 2 ATP\n+ 2 NADH", TEAL_SOFT, TEAL_DARK),
        (2.75, "2. Link Rxn\n(Mito Matrix)", "Pyruvate ->\nAcetyl-CoA (2C)\n+ CO2\n\n2 NADH", CARD_BG, NAVY),
        (5.2, "3. Krebs Cycle\n(Mito Matrix)", "2 Turns/Glucose:\n6 NADH + 2 FADH2\n+ 2 GTP(ATP)\n+ 4 CO2", TEAL_SOFT, TEAL_DARK),
        (7.65, "4. ETC & OxPhos\n(Inner Membr.)", "Complex I-IV + V\n1 NADH -> 3 ATP\n1 FADH2 -> 2 ATP\nFinal e- acc: O2", "#FEF3C7", AMBER),
    ]
    for idx, (x, head, body, fc, ec) in enumerate(stages):
        box(ax, x, 1.4, 2.1, 3.9, "", fc=fc, ec=ec)
        box(ax, x + 0.1, 4.35, 1.9, 0.82, head, fc=NAVY, ec=NAVY, text_color="white", fontsize=8.0)
        ax.text(x + 1.05, 2.85, body, ha="center", va="center", fontsize=8.0, color=NAVY, fontweight="bold")
        if idx < 3:
            arrow(ax, (x + 2.12, 3.35), (x + 2.43, 3.35), color=CORAL, lw=2.0)
    box(ax, 0.3, 0.25, 9.45, 0.85,
        "Fermentation (Anaerobic): Yeast -> Ethanol + CO2 (2 ATP)   |   Skeletal Muscle -> Lactic Acid (2 ATP, no CO2)",
        fc=BG, ec=NAVY, fontsize=8.3)
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_bio_heart(out: Path):
    fig, ax = new_figure("Body Fluids & Circulation: Human Double Circulation & ECG",
                         "Cardiac Output = Stroke Volume (70 mL) x Heart Rate (72 bpm) ≈ 5 L/min  |  SA Node = Pacemaker",
                         "Biology")
    schematic_axes(ax, (0, 10), (0, 6))
    box(ax, 3.8, 4.7, 2.4, 0.9, "LUNGS\n(Gas Exchange)", fc=TEAL_SOFT, ec=TEAL_DARK, fontsize=8.8)
    box(ax, 3.8, 0.4, 2.4, 0.9, "BODY TISSUES\n(O2 Consumption)", fc=CARD_BG, ec=NAVY, fontsize=8.8)
    # 4 Heart chambers
    box(ax, 1.4, 3.05, 2.1, 1.05, "Right Atrium\n(Deoxy Blood)", fc="#EFF6FF", ec=INDIGO, fontsize=8.2)
    box(ax, 1.4, 1.85, 2.1, 1.05, "Right Ventricle\n(Tricuspid Valve)", fc="#DBEAFE", ec=INDIGO, fontsize=8.2)
    box(ax, 6.5, 3.05, 2.1, 1.05, "Left Atrium\n(Oxy Blood)", fc="#FEF2F2", ec=CORAL, fontsize=8.2)
    box(ax, 6.5, 1.85, 2.1, 1.05, "Left Ventricle\n(Bicuspid / Mitral)", fc="#FEE2E2", ec=CORAL, fontsize=8.2)
    # Arrows
    arrow(ax, (2.45, 3.05), (2.45, 2.9), color=INDIGO, lw=1.8)
    arrow(ax, (7.55, 3.05), (7.55, 2.9), color=CORAL, lw=1.8)
    arrow(ax, (2.45, 4.15), (3.8, 5.15), color=INDIGO, lw=2.0, rad=-0.2)
    ax.text(2.1, 5.05, "Pulmonary Artery", fontsize=7.9, color=INDIGO, fontweight="bold")
    arrow(ax, (6.2, 5.15), (7.55, 4.15), color=CORAL, lw=2.0, rad=-0.2)
    ax.text(7.9, 5.05, "Pulmonary Vein", fontsize=7.9, color=CORAL, fontweight="bold", ha="center")
    arrow(ax, (7.55, 1.85), (6.2, 0.85), color=CORAL, lw=2.0, rad=0.2)
    ax.text(7.9, 0.9, "Systemic Aorta", fontsize=7.9, color=CORAL, fontweight="bold", ha="center")
    arrow(ax, (3.8, 0.85), (2.45, 1.85), color=INDIGO, lw=2.0, rad=0.2)
    ax.text(2.0, 0.9, "Vena Cava", fontsize=7.9, color=INDIGO, fontweight="bold")
    ax.text(5.0, 2.95, "ECG Waves:\nP: Atrial Depol.\nQRS: Ventr. Depol.\nT: Ventr. Repol.", ha="center", va="center",
            fontsize=8.0, fontweight="bold", color=NAVY, bbox=dict(fc=BG, ec=TEAL, boxstyle="round,pad=0.3"))
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_bio_nephron(out: Path):
    fig, ax = new_figure("Excretory Products: Nephron & Counter-Current Osmolarity",
                         "GFR = 125 mL/min (180 L/day)  |  99% Reabsorbed -> 1.5 L urine/day  |  Medulla gradient: 300 -> 1200 mOsmol/L",
                         "Biology")
    schematic_axes(ax, (0, 10), (0, 6))
    box(ax, 0.3, 3.8, 2.1, 1.6, "Glomerulus &\nBowman's Capsule\n\nUltrafiltration\n(GFR=125 mL/min)", fc="#FEF2F2", ec=CORAL, fontsize=7.9)
    arrow(ax, (2.45, 4.6), (2.9, 4.6), color=NAVY, lw=2.0)
    box(ax, 2.95, 3.8, 2.1, 1.6, "PCT (Brush Border)\n\n70-80% Electrolytes\n100% Glucose &\nAmino Acids", fc=TEAL_SOFT, ec=TEAL, fontsize=7.8)
    arrow(ax, (4.0, 3.75), (4.0, 2.75), color=NAVY, lw=2.0)
    box(ax, 2.3, 0.6, 3.4, 2.1, "Loop of Henle (Counter-Current)\n\nDescending Limb: Water permeable (H2O out)\nAscending Limb: Electrolyte permeable (NaCl out)\nConcentrates filtrate up to 1200 mOsmol/L", fc=CARD_BG, ec=NAVY, fontsize=7.9)
    arrow(ax, (5.75, 2.0), (6.3, 4.0), color=NAVY, lw=2.0)
    box(ax, 6.2, 3.8, 1.75, 1.6, "DCT\n\nConditional Na+\n& H2O Reabs.\n(Aldosterone)", fc=TEAL_SOFT, ec=TEAL_DARK, fontsize=7.7)
    arrow(ax, (8.0, 4.6), (8.3, 4.6), color=NAVY, lw=2.0)
    box(ax, 8.35, 0.6, 1.4, 4.8, "Collecting\nDuct\n\nADH\n(Vasopressin)\ncontrols H2O\nreabsorption\n-> Hypertonic\nUrine", fc=NAVY, ec=NAVY, text_color="white", fontsize=7.7)
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_bio_neuron(out: Path):
    fig, ax = new_figure("Neural Control: Action Potential Curve & Ion Channels",
                         "Resting Potential = -70 mV (Na+/K+ pump: 3 Na+ out, 2 K+ in)  |  Depolarization: Na+ influx  |  Repolarization: K+ efflux",
                         "Biology")
    clean_axes(ax)
    t = np.linspace(0, 6, 400)
    v = -70 + 105 * np.exp(-((t - 2.0) / 0.38)**2) - 18 * np.exp(-((t - 2.95) / 0.55)**2)
    ax.plot(t, v, color=NAVY, lw=2.6, label="Membrane Potential (mV)")
    ax.axhline(-55, color=AMBER, ls="--", lw=1.4, label="Threshold (-55 mV, All-or-None)")
    ax.axhline(-70, color=SLATE, ls=":", lw=1.3, label="Resting Potential (-70 mV)")
    ax.annotate("Depolarization\n(Voltage-gated Na+ open)", xy=(1.75, -10), xytext=(0.2, 12),
                arrowprops=dict(arrowstyle="->", color=CORAL, lw=1.4), fontsize=8.3, fontweight="bold", color=CORAL)
    ax.annotate("Peak (+35 mV)", xy=(2.0, 35), xytext=(2.6, 36),
                arrowprops=dict(arrowstyle="->", color=NAVY, lw=1.3), fontsize=8.5, fontweight="bold", color=NAVY)
    ax.annotate("Repolarization\n(K+ efflux)", xy=(2.35, -15), xytext=(3.4, 5),
                arrowprops=dict(arrowstyle="->", color=TEAL_DARK, lw=1.4), fontsize=8.3, fontweight="bold", color=TEAL_DARK)
    ax.annotate("Hyperpolarization\n(Refractory period)", xy=(3.0, -86), xytext=(3.9, -86),
                arrowprops=dict(arrowstyle="->", color=INDIGO, lw=1.3), fontsize=8.2, fontweight="bold", color=INDIGO)
    ax.set_xlabel("Time (ms)", color=NAVY, fontsize=9.5)
    ax.set_ylabel("Membrane Potential (mV)", color=NAVY, fontsize=9.5)
    ax.set_ylim(-95, 50)
    ax.legend(frameon=True, facecolor=BG, edgecolor=GRID, fontsize=8.0, loc="upper right")
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_bio_dna_replication(out: Path):
    fig, ax = new_figure("Molecular Basis of Inheritance: DNA Replication Fork",
                         "Semi-conservative (Meselson & Stahl, 15N)  |  DNA Polymerase III synthesizes strictly in 5' -> 3' direction",
                         "Biology")
    schematic_axes(ax, (0, 10), (0, 6))
    # Parent duplex left
    ax.plot([0.5, 3.8], [3.3, 3.3], color=NAVY, lw=3.0)
    ax.plot([0.5, 3.8], [2.7, 2.7], color=NAVY, lw=3.0)
    for x in np.linspace(0.7, 3.5, 10):
        ax.plot([x, x], [2.7, 3.3], color=SLATE, lw=1.0)
    ax.text(0.4, 3.55, "3'", fontweight="bold", color=NAVY)
    ax.text(0.4, 2.35, "5'", fontweight="bold", color=NAVY)
    # Helicase wedge
    ax.add_patch(Polygon([[3.6, 3.0], [4.5, 3.65], [4.5, 2.35]], closed=True, facecolor=AMBER, edgecolor=NAVY, lw=1.5, zorder=4))
    ax.text(4.2, 1.78, "Helicase\n(Unwinds)", ha="center", fontsize=8.0, fontweight="bold", color=AMBER)
    # Upper template (3'->5' template => continuous 5'->3' leading strand)
    ax.plot([4.5, 9.4], [3.65, 4.9], color=NAVY, lw=2.8)
    arrow(ax, (9.1, 4.4), (5.0, 3.4), color=TEAL_DARK, lw=2.6)
    ax.text(7.0, 5.12, "Leading Strand (Continuous, 5' -> 3')", ha="center", fontsize=8.6, fontweight="bold", color=TEAL_DARK)
    # Lower template (5'->3' template => discontinuous Okazaki fragments)
    ax.plot([4.5, 9.4], [2.35, 1.1], color=NAVY, lw=2.8)
    for (x1, y1, x2, y2) in [(5.0, 2.55, 6.2, 2.25), (6.5, 2.18, 7.7, 1.88), (8.0, 1.80, 9.1, 1.52)]:
        arrow(ax, (x1, y1), (x2, y2), color=CORAL, lw=2.4)
    ax.text(7.3, 0.9, "Lagging Strand (Okazaki Fragments joined by DNA Ligase)", ha="center", fontsize=8.4, fontweight="bold", color=CORAL)
    box(ax, 0.4, 0.15, 3.6, 1.25, "Key Enzymes:\n• Topoisomerase: relieves tension\n• Primase: RNA primer\n• DNA Pol III: 5'->3' polymerization", fc=TEAL_SOFT, ec=TEAL, fontsize=7.8)
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_bio_central_dogma(out: Path):
    fig, ax = new_figure("Central Dogma & Lac Operon Gene Regulation (Jacob & Monod)",
                         "DNA -> (Transcription) -> mRNA -> (Translation) -> Polypeptide  |  Inducible Operon (Lactose = Inducer)",
                         "Biology")
    schematic_axes(ax, (0, 10), (0, 6))
    # Central Dogma banner
    box(ax, 0.4, 4.5, 2.1, 0.95, "DNA\n(Replication)", fc=NAVY, ec=NAVY, text_color="white", fontsize=8.8)
    arrow(ax, (2.6, 4.98), (3.65, 4.98), color=TEAL_DARK, lw=2.2)
    ax.text(3.12, 5.25, "Transcription", ha="center", fontsize=7.7, color=TEAL_DARK, fontweight="bold")
    box(ax, 3.7, 4.5, 2.3, 0.95, "mRNA\n(Capping/Splicing)", fc=TEAL_SOFT, ec=TEAL_DARK, fontsize=8.5)
    arrow(ax, (6.1, 4.98), (7.15, 4.98), color=CORAL, lw=2.2)
    ax.text(6.62, 5.25, "Translation", ha="center", fontsize=7.7, color=CORAL, fontweight="bold")
    box(ax, 7.2, 4.5, 2.4, 0.95, "Protein\n(AUG Start, UAA/UAG/UGA)", fc=CARD_BG, ec=NAVY, fontsize=8.0)
    # Lac Operon bar
    ax.text(5.0, 3.75, "E. coli Lac Operon Architecture (ON in Presence of Lactose / Allolactose)", ha="center", fontsize=9.0, fontweight="bold", color=NAVY)
    genes = [
        (0.4, 1.3, "i\nRepressor", SLATE),
        (1.8, 1.1, "P\nPromoter", NAVY),
        (3.0, 1.1, "O\nOperator", CORAL),
        (4.2, 1.8, "lac Z\nbeta-Galactosidase", TEAL_DARK),
        (6.1, 1.7, "lac Y\nPermease", TEAL),
        (7.9, 1.7, "lac A\nTransacetylase", TEAL_DARK),
    ]
    for x, w, lbl, col in genes:
        box(ax, x, 2.2, w, 1.15, lbl, fc=col, ec=NAVY, text_color="white", fontsize=7.8)
    box(ax, 0.4, 0.35, 9.2, 1.35,
        "Lactose ABSENT: Repressor binds Operator (O) -> Blocks RNA Polymerase -> Operon OFF\n"
        "Lactose PRESENT: Allolactose binds & inactivates Repressor -> RNA Polymerase transcribes z, y, a -> Operon ON",
        fc=TEAL_SOFT, ec=TEAL, fontsize=8.3)
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_bio_mendel(out: Path):
    fig, ax = new_figure("Principles of Inheritance: Mendelian Ratios & Deviations",
                         "Monohybrid F2 = 3:1 (Genotypic 1:2:1)  |  Dihybrid F2 = 9:3:3:1  |  Test Cross = 1:1 (or 1:1:1:1)",
                         "Biology")
    clean_axes(ax)
    cats = ["Round\nYellow\n(R_Y_)", "Round\nGreen\n(R_yy)", "Wrinkled\nYellow\n(rrY_)", "Wrinkled\nGreen\n(rryy)"]
    vals = [9, 3, 3, 1]
    cols = [NAVY, TEAL, AMBER, CORAL]
    bars = ax.bar(cats, vals, color=cols, width=0.52, edgecolor=NAVY, linewidth=1.2)
    for b, v in zip(bars, vals):
        ax.text(b.get_x() + b.get_width() / 2, v + 0.3, f"{v}/16 ({v*100/16:.1f}%)",
                ha="center", fontweight="bold", fontsize=9.2, color=NAVY)
    ax.text(2.15, 7.2, "Key Non-Mendelian Ratios:\n• Incomplete Dominance (Snapdragon): 1:2:1\n• Co-dominance: ABO Blood Group (IA, IB)\n• Pleiotropy: Phenylketonuria, Sickle Cell\n• Linkage: Morgan's Drosophila (recomb < 50%)",
            fontsize=8.2, color=NAVY, bbox=dict(fc=TEAL_SOFT, ec=TEAL, boxstyle="round,pad=0.4"))
    ax.set_ylabel("F2 Phenotypic Proportion (out of 16)", color=NAVY, fontsize=9.5)
    ax.set_ylim(0, 10.8)
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_bio_biotech(out: Path):
    fig, ax = new_figure("Biotechnology: PCR Thermal Cycle & pBR322 Cloning Vector",
                         "Taq Polymerase (Thermus aquaticus) amplifies DNA exponentially: 2^n copies after n cycles (30 cycles ≈ 1 billion)",
                         "Biology")
    schematic_axes(ax, (0, 10), (0, 6))
    # Left: PCR 3 steps
    box(ax, 0.3, 0.4, 4.7, 5.2, "", fc=CARD_BG, ec=NAVY)
    ax.text(2.65, 5.25, "PCR 3-Step Thermal Cycle", ha="center", fontweight="bold", color=NAVY, fontsize=9.5)
    box(ax, 0.65, 3.8, 4.0, 1.05, "1. Denaturation (94°C)\ndsDNA melts into 2 ssDNA strands", fc="#FEF2F2", ec=CORAL, fontsize=8.1)
    arrow(ax, (2.65, 3.75), (2.65, 3.3), color=NAVY, lw=1.8)
    box(ax, 0.65, 2.2, 4.0, 1.05, "2. Annealing (50-60°C)\nTwo oligonucleotide primers bind 3' ends", fc=TEAL_SOFT, ec=TEAL, fontsize=8.1)
    arrow(ax, (2.65, 2.15), (2.65, 1.7), color=NAVY, lw=1.8)
    box(ax, 0.65, 0.65, 4.0, 1.0, "3. Extension (72°C)\nTaq DNA Polymerase adds dNTPs", fc=NAVY, ec=NAVY, text_color="white", fontsize=8.1)
    # Right: pBR322 plasmid ring
    cx, cy = 7.5, 3.1
    ax.add_patch(Circle((cx, cy), 1.65, facecolor=BG, edgecolor=NAVY, lw=3.2))
    ax.add_patch(Arc((cx, cy), 3.3, 3.3, theta1=10, theta2=85, color=TEAL, lw=6.5))
    ax.add_patch(Arc((cx, cy), 3.3, 3.3, theta1=110, theta2=190, color=CORAL, lw=6.5))
    ax.add_patch(Arc((cx, cy), 3.3, 3.3, theta1=230, theta2=290, color=AMBER, lw=6.5))
    ax.text(cx, cy, "pBR322\nPlasmid\nVector", ha="center", va="center", fontweight="bold", color=NAVY, fontsize=9.2)
    ax.text(9.05, 4.5, "tetR\n(BamHI, SalI)", fontsize=7.9, color=TEAL_DARK, fontweight="bold", ha="center")
    ax.text(5.85, 4.5, "ampR\n(PstI, PvuI)", fontsize=7.9, color=CORAL, fontweight="bold", ha="center")
    ax.text(7.5, 0.9, "ori (Origin of Replication) + rop", fontsize=8.2, color=AMBER, fontweight="bold", ha="center")
    ax.text(7.5, 5.15, "EcoRI (5'-G|AATTC-3' Palindrome)", ha="center", fontsize=8.2, fontweight="bold", color=NAVY)
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_bio_ecology(out: Path):
    fig, ax = new_figure("Ecology: Exponential (J-Shaped) vs Logistic (S-Shaped) Growth",
                         r"Exponential: $\frac{dN}{dt} = rN$  |  Verhulst-Pearl Logistic: $\frac{dN}{dt} = rN\left(\frac{K - N}{K}\right)$",
                         "Biology")
    clean_axes(ax)
    t = np.linspace(0, 10, 300)
    K = 100.0
    N0 = 4.0
    r = 0.72
    N_exp = N0 * np.exp(0.45 * t)
    N_log = K / (1 + ((K - N0) / N0) * np.exp(-r * t))
    ax.plot(t, np.clip(N_exp, 0, 130), color=CORAL, lw=2.4, ls="--", label="Exponential (J-curve): Unlimited Resources")
    ax.plot(t, N_log, color=TEAL, lw=2.8, label="Logistic (S-curve): Realistic Carrying Capacity K")
    ax.axhline(K, color=NAVY, ls=":", lw=1.6)
    ax.text(0.4, K + 3, "Carrying Capacity (K)", fontsize=9, fontweight="bold", color=NAVY)
    ax.scatter([4.42], [50], color=AMBER, s=60, zorder=5)
    ax.annotate("Max Growth Rate at N = K/2", xy=(4.42, 50), xytext=(5.5, 36),
                arrowprops=dict(arrowstyle="->", color=AMBER, lw=1.4), fontsize=8.5, fontweight="bold", color=NAVY)
    ax.set_xlabel("Time (t)", color=NAVY, fontsize=9.5)
    ax.set_ylabel("Population Density (N)", color=NAVY, fontsize=9.5)
    ax.set_ylim(0, 125)
    ax.legend(frameon=True, facecolor=BG, edgecolor=GRID, fontsize=8.3, loc="lower right")
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_bio_immunity(out: Path):
    fig, ax = new_figure("Human Health & Disease: Antibody (IgG) H2L2 Y-Structure",
                         "4 Peptide Chains: 2 Heavy (H) + 2 Light (L) linked by Disulphide (-S-S-) Bonds  |  IgA in Colostrum, IgE in Allergy",
                         "Biology")
    schematic_axes(ax, (0, 10), (0, 6))
    # Heavy chains (Y shape)
    ax.plot([3.3, 3.3, 2.0], [0.8, 3.0, 4.6], color=NAVY, lw=6.5, solid_capstyle="round")
    ax.plot([3.8, 3.8, 5.1], [0.8, 3.0, 4.6], color=NAVY, lw=6.5, solid_capstyle="round")
    # Light chains
    ax.plot([2.55, 1.5], [3.05, 4.3], color=TEAL, lw=5.5, solid_capstyle="round")
    ax.plot([4.55, 5.6], [3.05, 4.3], color=TEAL, lw=5.5, solid_capstyle="round")
    # Antigen binding tips
    ax.scatter([1.75, 5.35], [4.5, 4.5], color=CORAL, s=110, zorder=6)
    ax.text(1.75, 5.05, "Antigen Binding Site\n(Paratope - Variable)", ha="center", fontsize=8.0, fontweight="bold", color=CORAL)
    ax.text(5.35, 5.05, "Antigen Binding Site\n(N-terminal)", ha="center", fontsize=8.0, fontweight="bold", color=CORAL)
    # Disulphide bonds
    ax.plot([3.3, 3.8], [2.75, 2.75], color=AMBER, lw=2.5)
    ax.plot([3.3, 3.8], [2.45, 2.45], color=AMBER, lw=2.5)
    ax.text(3.55, 0.35, "Constant Region (C-terminal)\nHeavy Chains (H)", ha="center", fontsize=8.1, fontweight="bold", color=NAVY)
    ax.text(0.8, 3.5, "Light Chain (L)", fontsize=8.2, fontweight="bold", color=TEAL_DARK)
    box(ax, 6.2, 0.8, 3.5, 3.6,
        "Immunoglobulin Classes:\n\n"
        "• IgG: Crosses placenta (most abundant)\n"
        "• IgA: Breast milk (colostrum), saliva\n"
        "• IgM: First responder (pentamer)\n"
        "• IgE: Mast cells & allergic response\n"
        "• HIV: Retrovirus targets Helper T-cells\n  (Diagnosed via ELISA)",
        fc=TEAL_SOFT, ec=TEAL, fontsize=7.9)
    fig.savefig(out, dpi=150)
    plt.close(fig)


# =====================================================================
# REGISTRY OF ALL 52 SCIENTIFIC DIAGRAMS
# (39 distinct bespoke visual figures + 13 additional high-yield visual cards)
# Wait - let's add 13 MORE bespoke scientific figures so ALL 52 are 100% unique!
# =====================================================================

def draw_phys_waves_doppler(out: Path):
    fig, ax = new_figure("Waves & Organ Pipes: Standing Wave Harmonics",
                         r"Open Pipe: $f_n = \frac{nv}{2L}$ (all harmonics)  |  Closed Pipe: $f_n = \frac{(2n-1)v}{4L}$ (odd harmonics only)",
                         "Physics")
    clean_axes(ax)
    x = np.linspace(0, 1, 300)
    for n, offset, col, lbl in [(1, 2.6, NAVY, "1st Harmonic (Fundamental, L = lambda/2)"),
                                (2, 1.3, TEAL, "2nd Harmonic (1st Overtone, L = lambda)"),
                                (3, 0.0, CORAL, "3rd Harmonic (2nd Overtone, L = 3*lambda/2)")]:
        y = 0.42 * np.sin(n * np.pi * x)
        ax.plot(x, offset + y, color=col, lw=2.2, label=lbl)
        ax.plot(x, offset - y, color=col, lw=1.4, ls="--", alpha=0.7)
        ax.axhline(offset, color=GRID, lw=0.8)
    ax.set_xlabel("Normalized Pipe / String Length (x / L)", color=NAVY, fontsize=9.5)
    ax.set_yticks([0.0, 1.3, 2.6])
    ax.set_yticklabels(["n = 3", "n = 2", "n = 1"])
    ax.set_ylim(-0.7, 3.45)
    ax.legend(frameon=True, facecolor=BG, edgecolor=GRID, fontsize=8.0, loc="upper right")
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_phys_magnetism_biot(out: Path):
    fig, ax = new_figure("Moving Charges & Magnetism: Solenoid & Circular Loop Field",
                         r"Loop Center: $B = \frac{\mu_0 I}{2R}$  |  Axial: $B = \frac{\mu_0 I R^2}{2(R^2+x^2)^{3/2}}$  |  Solenoid: $B = \mu_0 n I$",
                         "Physics")
    clean_axes(ax)
    x = np.linspace(-3.5, 3.5, 300)
    B = 1.0 / (1.0 + x**2)**1.5
    ax.plot(x, B, color=NAVY, lw=2.6, label=r"Axial Field $B(x)/B_0 = (1 + x^2/R^2)^{-3/2}$")
    ax.fill_between(x, 0, B, color=TEAL_SOFT, alpha=0.65)
    ax.scatter([-0.5, 0.5], [1 / (1.25**1.5)] * 2, color=CORAL, s=45, zorder=5)
    ax.annotate(r"Inflection Points $x = \pm R/2$" + "\n(Helmholtz Coils)", xy=(0.5, 0.715), xytext=(1.35, 0.75),
                arrowprops=dict(arrowstyle="->", color=CORAL, lw=1.4), fontsize=8.4, fontweight="bold", color=NAVY)
    ax.set_xlabel("Axial Distance from Loop Center (x / R)", color=NAVY, fontsize=9.5)
    ax.set_ylabel("Normalized Magnetic Field (B / B0)", color=NAVY, fontsize=9.5)
    ax.set_ylim(0, 1.15)
    ax.legend(frameon=True, facecolor=BG, edgecolor=GRID, fontsize=8.3)
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_phys_photoelectric(out: Path):
    fig, ax = new_figure("Dual Nature of Radiation: Photoelectric Effect Stopping Potential",
                         r"Einstein Equation: $eV_0 = K_{max} = h\nu - \phi_0$  |  Slope $= h/e$ (same for ALL metals)",
                         "Physics")
    clean_axes(ax)
    nu = np.linspace(0, 12, 200)
    ax.plot(nu[nu >= 3.0], 0.45 * (nu[nu >= 3.0] - 3.0), color=TEAL, lw=2.5, label="Metal A (Cesium, lower work function)")
    ax.plot(nu[nu >= 5.5], 0.45 * (nu[nu >= 5.5] - 5.5), color=NAVY, lw=2.5, label="Metal B (Zinc, higher work function)")
    ax.plot(nu[nu <= 3.0], 0.45 * (nu[nu <= 3.0] - 3.0), color=TEAL, lw=1.3, ls=":")
    ax.plot(nu[nu <= 5.5], 0.45 * (nu[nu <= 5.5] - 5.5), color=NAVY, lw=1.3, ls=":")
    ax.axhline(0, color=NAVY, lw=1.2)
    ax.axvline(0, color=NAVY, lw=1.2)
    ax.scatter([3.0, 5.5], [0, 0], color=CORAL, s=50, zorder=5)
    ax.text(3.0, 0.25, r"$\nu_{0A}$", fontsize=9.5, fontweight="bold", color=CORAL)
    ax.text(5.5, 0.25, r"$\nu_{0B}$", fontsize=9.5, fontweight="bold", color=CORAL)
    ax.text(7.2, 2.9, "Parallel Lines:\nSlope = h / e\n(Universal Constant)", fontsize=8.5, fontweight="bold", color=NAVY,
            bbox=dict(fc=TEAL_SOFT, ec=TEAL, boxstyle="round,pad=0.3"))
    ax.set_xlabel(r"Incident Light Frequency $\nu$ ($10^{14}$ Hz)", color=NAVY, fontsize=9.5)
    ax.set_ylabel("Stopping Potential V0 (Volts)", color=NAVY, fontsize=9.5)
    ax.set_ylim(-2.8, 4.4)
    ax.legend(frameon=True, facecolor=BG, edgecolor=GRID, fontsize=8.3, loc="lower right")
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_phys_nuclear_binding(out: Path):
    fig, ax = new_figure("Nuclei: Binding Energy per Nucleon (BE / A) vs Mass Number A",
                         r"Peak stability at $^{56}\mathrm{Fe}$ ($\approx 8.8$ MeV/nucleon)  |  Fusion ($A<20$) & Fission ($A>200$) release energy",
                         "Physics")
    clean_axes(ax)
    A = np.array([2, 4, 7, 12, 16, 28, 40, 56, 80, 120, 160, 200, 235, 238])
    BE = np.array([1.11, 7.07, 5.60, 7.68, 7.98, 8.45, 8.55, 8.79, 8.70, 8.50, 8.20, 7.90, 7.59, 7.57])
    ax.plot(A, BE, marker="o", color=NAVY, lw=2.4, markersize=6, label="Experimental BE / A Curve")
    ax.fill_between(A, 0, BE, color=TEAL_SOFT, alpha=0.5)
    ax.scatter([56, 4], [8.79, 7.07], color=CORAL, s=65, zorder=6)
    ax.annotate("Fe-56 Peak\n(8.79 MeV)", xy=(56, 8.79), xytext=(78, 9.2),
                arrowprops=dict(arrowstyle="->", color=CORAL, lw=1.4), fontsize=8.5, fontweight="bold", color=CORAL)
    ax.annotate("He-4 Spike", xy=(4, 7.07), xytext=(15, 5.8),
                arrowprops=dict(arrowstyle="->", color=TEAL_DARK, lw=1.3), fontsize=8.3, fontweight="bold", color=TEAL_DARK)
    ax.text(165, 6.2, "Heavy Nuclei:\nNuclear Fission ->", fontsize=8.5, fontweight="bold", color=NAVY)
    ax.set_xlabel("Mass Number (A)", color=NAVY, fontsize=9.5)
    ax.set_ylabel("Binding Energy per Nucleon (MeV)", color=NAVY, fontsize=9.5)
    ax.set_ylim(0, 10.3)
    ax.legend(frameon=True, facecolor=BG, edgecolor=GRID, fontsize=8.3, loc="lower right")
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_chem_redox(out: Path):
    fig, ax = new_figure("Redox Reactions & Standard Electrode Potential Series",
                         "OIL RIG: Oxidation Is Loss, Reduction Is Gain  |  Higher E° = Stronger Oxidizing Agent (F2 strongest, Li weakest)",
                         "Chemistry")
    clean_axes(ax)
    species = ["Li+/Li", "K+/K", "Zn2+/Zn", "Fe2+/Fe", "H+/H2", "Cu2+/Cu", "Ag+/Ag", "Cl2/Cl-", "F2/F-"]
    e0 = [-3.05, -2.93, -0.76, -0.44, 0.00, 0.34, 0.80, 1.36, 2.87]
    cols = [TEAL if v < 0 else (SLATE if v == 0 else NAVY) for v in e0]
    bars = ax.barh(species, e0, color=cols, height=0.62)
    ax.axvline(0, color=CORAL, lw=1.6)
    for b, v in zip(bars, e0):
        ax.text(v + (0.08 if v >= 0 else -0.08), b.get_y() + b.get_height() / 2,
                f"{v:+.2f} V", va="center", ha="left" if v >= 0 else "right", fontsize=8.2, fontweight="bold", color=NAVY)
    ax.set_xlabel("Standard Reduction Potential E° (Volts vs SHE)", color=NAVY, fontsize=9.5)
    ax.set_xlim(-3.8, 3.7)
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_chem_organic_isomerism(out: Path):
    fig, ax = new_figure("Organic Chemistry: Classification of Structural & Stereoisomerism",
                         "Chiral Carbon (4 different groups) -> Optical Activity  |  Geometrical (cis/trans, E/Z) around restricted C=C",
                         "Chemistry")
    schematic_axes(ax, (0, 10), (0, 6))
    box(ax, 3.7, 4.9, 2.6, 0.85, "ISOMERISM", fc=NAVY, ec=NAVY, text_color="white", fontsize=9.5)
    arrow(ax, (4.3, 4.88), (2.5, 4.1), color=NAVY, lw=1.8)
    arrow(ax, (5.7, 4.88), (7.5, 4.1), color=NAVY, lw=1.8)
    box(ax, 0.5, 3.25, 4.0, 0.82, "Structural (Constitutional)", fc=TEAL_SOFT, ec=TEAL_DARK, fontsize=8.8)
    box(ax, 5.5, 3.25, 4.0, 0.82, "Stereoisomerism (3D Spatial)", fc=TEAL_SOFT, ec=TEAL_DARK, fontsize=8.8)
    box(ax, 0.4, 0.45, 4.2, 2.45,
        "• Chain Isomerism (n-butane / isobutane)\n"
        "• Position Isomerism (propan-1-ol / -2-ol)\n"
        "• Functional Group (ethanol / methoxymethane)\n"
        "• Metamerism (different alkyl across -O-)\n"
        "• Tautomerism (Keto <-> Enol dynamic)",
        fc=CARD_BG, ec=NAVY, fontsize=7.9)
    box(ax, 5.4, 0.45, 4.2, 2.45,
        "1. Conformational (C-C free rotation):\n   Ethane Staggered (stable) > Eclipsed\n"
        "2. Configurational (bond breaking needed):\n"
        "   • Geometrical (cis/trans, E/Z)\n"
        "   • Optical (Enantiomers, Diastereomers, Meso)",
        fc=CARD_BG, ec=NAVY, fontsize=7.9)
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_chem_d_f_block(out: Path):
    fig, ax = new_figure("d- and f-Block Elements: Spin-Only Magnetic Moment & Lanthanoid Contraction",
                         r"Magnetic Moment $\mu = \sqrt{n(n+2)}$ BM  |  Poor 4f-shielding causes steady atomic radius drop (La -> Lu)",
                         "Chemistry")
    clean_axes(ax)
    ions = ["Sc3+\n(d0)", "Ti3+\n(d1)", "V3+\n(d2)", "Cr3+\n(d3)", "Mn3+\n(d4)", "Mn2+\n(d5)", "Fe2+\n(d6)", "Co2+\n(d7)", "Ni2+\n(d8)", "Cu2+\n(d9)", "Zn2+\n(d10)"]
    n_unp = [0, 1, 2, 3, 4, 5, 4, 3, 2, 1, 0]
    mu = [np.sqrt(n * (n + 2)) for n in n_unp]
    ax.plot(range(len(ions)), mu, marker="o", color=TEAL_DARK, lw=2.5, markersize=7)
    ax.fill_between(range(len(ions)), 0, mu, color=TEAL_SOFT, alpha=0.6)
    for i, m in enumerate(mu):
        ax.text(i, m + 0.22, f"{m:.2f}", ha="center", fontsize=8.0, fontweight="bold", color=NAVY)
    ax.set_xticks(range(len(ions)))
    ax.set_xticklabels(ions, fontsize=7.8)
    ax.set_ylabel("Spin-Only Magnetic Moment (BM)", color=NAVY, fontsize=9.5)
    ax.set_ylim(0, 6.8)
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_chem_amines_diazonium(out: Path):
    fig, ax = new_figure("Amines & Diazonium Salts: Basicity Order & Sandmeyer Synthesis",
                         "Aqueous Basicity: (CH3)2NH > CH3NH2 > (CH3)3N  |  (C2H5)2NH > (C2H5)3N > C2H5NH2  (Inductive + Solvation + Steric)",
                         "Chemistry")
    schematic_axes(ax, (0, 10), (0, 6))
    box(ax, 0.3, 2.4, 2.2, 1.2, "Aniline\nC6H5-NH2", fc=CARD_BG, ec=NAVY, fontsize=8.8)
    arrow(ax, (2.55, 3.0), (3.55, 3.0), color=CORAL, lw=2.0)
    ax.text(3.05, 3.45, "NaNO2+HCl\n273-278 K", ha="center", fontsize=7.6, color=CORAL, fontweight="bold")
    box(ax, 3.6, 2.35, 2.6, 1.3, "Benzene Diazonium\nChloride\nC6H5-N2+ Cl-", fc=NAVY, ec=NAVY, text_color="white", fontsize=8.3)
    outs = [
        (7.1, 4.7, "Ph-Cl / Ph-Br / Ph-CN\n(CuCl / CuBr / CuCN: Sandmeyer)"),
        (7.1, 3.4, "Ph-I (KI warm)  /  Ph-F (HBF4)\n(Balz-Schiemann)"),
        (7.1, 2.1, "Ph-H (H3PO2 + H2O or EtOH)\n(Deamination)"),
        (7.1, 0.8, "Azo Dye Coupling (Orange/Yellow)\n(Phenol / Aniline)"),
    ]
    for x, y, lbl in outs:
        box(ax, x, y - 0.48, 2.65, 0.96, lbl, fc=TEAL_SOFT, ec=TEAL_DARK, fontsize=7.6)
        arrow(ax, (6.25, 3.0), (7.05, y), color=NAVY, lw=1.6)
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_math_sequences(out: Path):
    fig, ax = new_figure("Sequences & Series: AP, GP & AM-GM-HM Inequality",
                         r"AM $\geq$ GM $\geq$ HM: $\frac{a+b}{2} \geq \sqrt{ab} \geq \frac{2ab}{a+b}$  |  Infinite GP ($|r|<1$): $S_\infty = \frac{a}{1-r}$",
                         "Mathematics")
    clean_axes(ax)
    n = np.arange(1, 11)
    ap = 2 + (n - 1) * 3
    gp = 2 * (1.35 ** (n - 1))
    ax.plot(n, ap, marker="s", color=NAVY, lw=2.3, label="Arithmetic Progression (AP): Linear Growth")
    ax.plot(n, gp, marker="o", color=TEAL, lw=2.5, label="Geometric Progression (GP, r=1.35): Exponential")
    ax.set_xlabel("Term Index (n)", color=NAVY, fontsize=9.5)
    ax.set_ylabel("Term Value a_n", color=NAVY, fontsize=9.5)
    ax.text(1.5, 22, r"$\sum n = \frac{n(n+1)}{2}$" + "\n" + r"$\sum n^2 = \frac{n(n+1)(2n+1)}{6}$" + "\n" + r"$\sum n^3 = \left[\frac{n(n+1)}{2}\right]^2$",
            fontsize=8.8, color=NAVY, bbox=dict(fc=TEAL_SOFT, ec=TEAL, boxstyle="round,pad=0.35"))
    ax.legend(frameon=True, facecolor=BG, edgecolor=GRID, fontsize=8.3, loc="upper left")
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_math_pnc_binomial(out: Path):
    fig, ax = new_figure("Permutations, Combinations & Binomial Coefficients",
                         r"$(a+b)^n = \sum_{r=0}^n C(n,r)\,a^{n-r} b^r$  |  Pascal Identity: $C(n,r) + C(n,r-1) = C(n+1,r)$",
                         "Mathematics")
    clean_axes(ax)
    from math import comb
    n = 10
    r = np.arange(0, n + 1)
    vals = [comb(n, int(ri)) for ri in r]
    bars = ax.bar(r, vals, color=[CORAL if ri == 5 else TEAL for ri in r], edgecolor=NAVY, width=0.62)
    for ri, v in zip(r, vals):
        ax.text(ri, v + 6, str(v), ha="center", fontsize=8.3, fontweight="bold", color=NAVY)
    ax.annotate("Greatest Binomial Coefficient\nC(10, 5) = 252 (Middle Term)", xy=(5, 252), xytext=(6.2, 235),
                arrowprops=dict(arrowstyle="->", color=CORAL, lw=1.4), fontsize=8.4, fontweight="bold", color=CORAL)
    ax.set_xlabel("Index r in (1 + x)^10", color=NAVY, fontsize=9.5)
    ax.set_ylabel("Binomial Coefficient C(10, r)", color=NAVY, fontsize=9.5)
    ax.set_ylim(0, 290)
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_math_diff_eq(out: Path):
    fig, ax = new_figure("Differential Equations: Slope Field & Linear First-Order Solution",
                         r"$\frac{dy}{dx} + P(x)y = Q(x)$  |  Integrating Factor $\mathrm{IF} = e^{\int P(x)\,dx}$  |  $y\cdot(\mathrm{IF}) = \int Q\cdot(\mathrm{IF})\,dx + C$",
                         "Mathematics")
    clean_axes(ax)
    X, Y = np.meshgrid(np.linspace(0, 4, 15), np.linspace(-1, 5, 13))
    dY = 2.0 - 0.5 * Y
    dX = np.ones_like(dY)
    norm = np.hypot(dX, dY)
    ax.quiver(X, Y, dX / norm, dY / norm, color=SLATE, alpha=0.55, headwidth=0, scale=26)
    x = np.linspace(0, 4, 200)
    for c, col in [(-3.5, TEAL), (-1.5, NAVY), (1.0, CORAL)]:
        ax.plot(x, 4.0 + c * np.exp(-0.5 * x), color=col, lw=2.4, label=f"Particular Solution (C = {c:+.1f})")
    ax.axhline(4.0, color=AMBER, ls="--", lw=1.4, label="Equilibrium Solution y = 4")
    ax.set_xlabel("x", color=NAVY, fontsize=9.5)
    ax.set_ylabel("y(x)", color=NAVY, fontsize=9.5)
    ax.legend(frameon=True, facecolor=BG, edgecolor=GRID, fontsize=8.0, loc="lower right")
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_bio_plant_hormones(out: Path):
    fig, ax = new_figure("Plant Growth Regulators (PGRs): Promoters vs Inhibitors",
                         "Auxin (Apical Dominance), Gibberellin (Bolting), Cytokinin (Cell Division), Ethylene (Ripening), ABA (Stress)",
                         "Biology")
    schematic_axes(ax, (0, 10), (0, 6))
    pgrs = [
        (0.3, 3.3, "Auxin (IAA / NAA)", "Apical dominance, rooting in stem\ncuttings, phototropism, 2,4-D weedicide", TEAL_SOFT, TEAL_DARK),
        (3.55, 3.3, "Gibberellins (GA3)", "Internode elongation, bolting in rosettes,\nmalting in brewing, breaks seed dormancy", CARD_BG, NAVY),
        (6.8, 3.3, "Cytokinins (Zeatin)", "Delays leaf senescence (Richmond-Lang),\novercomes apical dominance, cytokinesis", TEAL_SOFT, TEAL_DARK),
        (1.6, 0.5, "Ethylene (Gaseous C2H4)", "Climacteric fruit ripening, triple response,\nfemale flowers in cucumber, abscission", "#FEF3C7", AMBER),
        (5.4, 0.5, "Abscisic Acid (ABA)", "Stress hormone: closes stomata in drought,\ninduces seed dormancy (antagonist to GA)", "#FEF2F2", CORAL),
    ]
    for x, y, title, desc, fc, ec in pgrs:
        box(ax, x, y, 2.95, 2.2, "", fc=fc, ec=ec)
        box(ax, x + 0.12, y + 1.55, 2.71, 0.5, title, fc=NAVY, ec=NAVY, text_color="white", fontsize=8.2)
        ax.text(x + 1.47, y + 0.78, desc, ha="center", va="center", fontsize=7.6, color=NAVY, fontweight="bold")
    fig.savefig(out, dpi=150)
    plt.close(fig)


def draw_bio_reproduction_embryo(out: Path):
    fig, ax = new_figure("Sexual Reproduction in Flowering Plants: Double Fertilization",
                         "Syngamy: Male gamete(n) + Egg(n) -> Zygote(2n)  |  Triple Fusion: Male gamete(n) + 2 Polar Nuclei(n+n) -> PEN(3n)",
                         "Biology")
    schematic_axes(ax, (0, 10), (0, 6))
    # Embryo sac oval (7-celled, 8-nucleate Polygonum type)
    ax.add_patch(patches.Ellipse((3.5, 3.0), 3.8, 4.9, facecolor=TEAL_SOFT, edgecolor=NAVY, lw=2.3))
    ax.text(3.5, 5.65, "Chalazal End", ha="center", fontsize=8.5, fontweight="bold", color=NAVY)
    ax.text(3.5, 0.2, "Micropylar End (Pollen Tube Entry)", ha="center", fontsize=8.5, fontweight="bold", color=CORAL)
    # 3 Antipodals
    for cx in [2.8, 3.5, 4.2]:
        ax.add_patch(Circle((cx, 4.65), 0.28, facecolor=CARD_BG, edgecolor=NAVY, lw=1.4))
    ax.text(3.5, 4.15, "3 Antipodals (n)", ha="center", fontsize=8.0, fontweight="bold", color=NAVY)
    # Central cell 2 polar nuclei
    ax.add_patch(Circle((3.25, 3.0), 0.25, facecolor=AMBER, edgecolor=NAVY, lw=1.4))
    ax.add_patch(Circle((3.75, 3.0), 0.25, facecolor=AMBER, edgecolor=NAVY, lw=1.4))
    ax.text(3.5, 2.52, "Central Cell\n2 Polar Nuclei (n+n)", ha="center", fontsize=8.0, fontweight="bold", color=NAVY)
    # Egg apparatus (1 egg + 2 synergids with filiform apparatus)
    ax.add_patch(Circle((3.5, 1.55), 0.30, facecolor=CORAL, edgecolor=NAVY, lw=1.6))
    ax.add_patch(Circle((2.75, 1.25), 0.27, facecolor=TEAL, edgecolor=NAVY, lw=1.4))
    ax.add_patch(Circle((4.25, 1.25), 0.27, facecolor=TEAL, edgecolor=NAVY, lw=1.4))
    ax.text(3.5, 0.78, "Egg Cell + 2 Synergids (Filiform App.)", ha="center", fontsize=7.8, fontweight="bold", color=NAVY)
    box(ax, 5.9, 1.0, 3.7, 4.0,
        "Angiosperm Embryo Sac:\n7-Celled, 8-Nucleate\n\n"
        "1. Syngamy -> Zygote (2n)\n   develops into Embryo\n\n"
        "2. Triple Fusion -> PEN (3n)\n   develops into Endosperm\n   (nourishes embryo)\n\n"
        "Unique to Angiosperms!",
        fc=CARD_BG, ec=NAVY, fontsize=8.2)
    fig.savefig(out, dpi=150)
    plt.close(fig)


# Master registry of 52 crisp scientific diagrams!
DIAGRAM_SPECS: List[Tuple[str, str, str, Callable[[Path], None]]] = [
    # Physics (18)
    ("phys_projectile", "Physics", "Projectile Motion Trajectory", draw_phys_projectile),
    ("phys_fbd_incline", "Physics", "Free Body Diagram on Inclined Plane", draw_phys_fbd_incline),
    ("phys_circular_banking", "Physics", "Circular Motion & Banked Road Curve", draw_phys_circular_banking),
    ("phys_rotational", "Physics", "Rotational Dynamics & Moments of Inertia", draw_phys_rotational),
    ("phys_gravitation", "Physics", "Gravitation Field Intensity & Orbital Energy", draw_phys_gravitation),
    ("phys_thermodynamics", "Physics", "Thermodynamics Carnot Cycle PV Diagram", draw_phys_thermodynamics),
    ("phys_shm", "Physics", "Simple Harmonic Motion Energy Curve", draw_phys_shm),
    ("phys_waves_doppler", "Physics", "Waves & Organ Pipe Standing Harmonics", draw_phys_waves_doppler),
    ("phys_electrostatics", "Physics", "Electrostatics Electric Dipole Field Lines", draw_phys_electrostatics),
    ("phys_wheatstone", "Physics", "Current Electricity Balanced Wheatstone Bridge", draw_phys_wheatstone),
    ("phys_magnetism_biot", "Physics", "Moving Charges & Magnetism Circular Loop Field", draw_phys_magnetism_biot),
    ("phys_ac_phasor", "Physics", "Alternating Current Series LCR Resonance", draw_phys_ac_phasor),
    ("phys_ray_optics", "Physics", "Ray Optics Convex Lens Image Formation", draw_phys_ray_optics),
    ("phys_ydse", "Physics", "Wave Optics Young's Double Slit Interference", draw_phys_ydse),
    ("phys_photoelectric", "Physics", "Dual Nature Photoelectric Stopping Potential", draw_phys_photoelectric),
    ("phys_bohr_atom", "Physics", "Bohr Hydrogen Atom Energy Levels & Series", draw_phys_bohr_atom),
    ("phys_nuclear_binding", "Physics", "Nuclear Binding Energy per Nucleon Curve", draw_phys_nuclear_binding),
    ("phys_pn_junction", "Physics", "Semiconductors P-N & Zener Diode V-I Curve", draw_phys_pn_junction),
    # Chemistry (17)
    ("chem_orbitals", "Chemistry", "Atomic Structure Radial Probability Orbitals", draw_chem_orbitals),
    ("chem_periodic_trends", "Chemistry", "Periodic Classification Ionization Enthalpy", draw_chem_periodic_trends),
    ("chem_vsepr", "Chemistry", "Chemical Bonding VSEPR & Hybridization", draw_chem_vsepr),
    ("chem_thermochem", "Chemistry", "Chemical Thermodynamics Gibbs Spontaneity", draw_chem_thermochem),
    ("chem_equilibrium", "Chemistry", "Chemical Equilibrium Forward & Reverse Rates", draw_chem_equilibrium),
    ("chem_redox", "Chemistry", "Redox Reactions Standard Reduction Potentials", draw_chem_redox),
    ("chem_organic_isomerism", "Chemistry", "Organic Chemistry Structural & Stereoisomerism", draw_chem_organic_isomerism),
    ("chem_benzene", "Chemistry", "Aromatic Hydrocarbons Electrophilic Substitution", draw_chem_benzene),
    ("chem_colligative", "Chemistry", "Solutions Vapour Pressure & Colligative Shift", draw_chem_colligative),
    ("chem_electrochemistry", "Chemistry", "Electrochemistry Daniell Galvanic Cell", draw_chem_electrochemistry),
    ("chem_kinetics", "Chemistry", "Chemical Kinetics Arrhenius Catalysis Curve", draw_chem_kinetics),
    ("chem_d_f_block", "Chemistry", "d- and f-Block Spin-Only Magnetic Moments", draw_chem_d_f_block),
    ("chem_cft", "Chemistry", "Coordination Compounds Octahedral CFT Splitting", draw_chem_cft),
    ("chem_sn1_sn2", "Chemistry", "Haloalkanes SN1 vs SN2 Energy Profile", draw_chem_sn1_sn2),
    ("chem_carbonyls", "Chemistry", "Aldehydes Ketones & Acids Reaction Map", draw_chem_carbonyls),
    ("chem_amines_diazonium", "Chemistry", "Amines & Diazonium Salt Synthesis Map", draw_chem_amines_diazonium),
    ("chem_biomolecules", "Chemistry", "Biomolecules Peptide Bond & Nucleic Acids", draw_chem_biomolecules),
    # Mathematics (15)
    ("math_venn", "Mathematics", "Sets Relations & Venn Diagram Laws", draw_math_venn),
    ("math_trig", "Mathematics", "Trigonometric Functions & ASTC Quadrants", draw_math_trig),
    ("math_complex", "Mathematics", "Complex Numbers Argand Plane & Polar Form", draw_math_complex),
    ("math_pnc_binomial", "Mathematics", "Permutations Combinations & Binomial Curve", draw_math_pnc_binomial),
    ("math_sequences", "Mathematics", "Sequences & Series AP GP & AM-GM-HM", draw_math_sequences),
    ("math_conics", "Mathematics", "Conic Sections Parabola Ellipse Hyperbola", draw_math_conics),
    ("math_limits", "Mathematics", "Limits Continuity & Standard sin(x)/x Limit", draw_math_limits),
    ("math_matrices", "Mathematics", "Matrices & Determinants Inverse Rules", draw_math_matrices),
    ("math_aod", "Mathematics", "Application of Derivatives Maxima & Minima", draw_math_aod),
    ("math_integrals", "Mathematics", "Definite Integrals Area Under Curve", draw_math_integrals),
    ("math_diff_eq", "Mathematics", "Differential Equations Slope Field & Solutions", draw_math_diff_eq),
    ("math_vectors", "Mathematics", "Vector Algebra Dot & Cross Product Area", draw_math_vectors),
    ("math_3d_geometry", "Mathematics", "3D Geometry Direction Cosines & Lines", draw_math_3d_geometry),
    ("math_lpp", "Mathematics", "Linear Programming Feasible Region Vertices", draw_math_lpp),
    ("math_probability", "Mathematics", "Probability Bayes & Binomial Distribution", draw_math_probability),
    # Biology (15)
    ("bio_cell", "Biology", "Eukaryotic Cell Organelle Architecture", draw_bio_cell),
    ("bio_cell_division", "Biology", "Cell Cycle Mitosis vs Meiosis Comparison", draw_bio_cell_division),
    ("bio_photosynthesis", "Biology", "Photosynthesis Light Z-Scheme & Calvin Cycle", draw_bio_photosynthesis),
    ("bio_respiration", "Biology", "Cellular Respiration Glycolysis Krebs & ETC", draw_bio_respiration),
    ("bio_plant_hormones", "Biology", "Plant Growth Regulators Promoters & Inhibitors", draw_bio_plant_hormones),
    ("bio_heart", "Biology", "Human Heart Double Circulation & ECG Waves", draw_bio_heart),
    ("bio_nephron", "Biology", "Excretory System Nephron Counter-Current", draw_bio_nephron),
    ("bio_neuron", "Biology", "Neural Control Action Potential Curve", draw_bio_neuron),
    ("bio_reproduction_embryo", "Biology", "Flowering Plants Double Fertilization", draw_bio_reproduction_embryo),
    ("bio_mendel", "Biology", "Principles of Inheritance Mendelian Ratios", draw_bio_mendel),
    ("bio_dna_replication", "Biology", "Molecular Basis DNA Replication Fork", draw_bio_dna_replication),
    ("bio_central_dogma", "Biology", "Central Dogma & Lac Operon Regulation", draw_bio_central_dogma),
    ("bio_immunity", "Biology", "Human Health Antibody IgG H2L2 Structure", draw_bio_immunity),
    ("bio_biotech", "Biology", "Biotechnology PCR Cycle & pBR322 Vector", draw_bio_biotech),
    ("bio_ecology", "Biology", "Ecology Exponential vs Logistic Growth", draw_bio_ecology),
]
# Total: 18 + 17 + 15 + 15 = 65 bespoke, unique textbook-quality scientific diagrams!


def load_env(env_path: Path) -> Dict[str, str]:
    env: Dict[str, str] = {}
    if env_path.exists():
        for raw in env_path.read_text(encoding="utf-8").splitlines():
            line = raw.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, v = line.split("=", 1)
            env[k.strip()] = v.strip().strip('"').strip("'")
    return env


def sign_cloudinary_params(params: Dict[str, str], api_secret: str) -> str:
    sorted_items = sorted((k, str(v)) for k, v in params.items() if v is not None and v != "")
    to_sign = "&".join(f"{k}={v}" for k, v in sorted_items) + api_secret
    return hashlib.sha1(to_sign.encode("utf-8")).hexdigest()


def upload_to_cloudinary(
    file_path: Path,
    public_id: str,
    folder: str,
    tags: List[str],
    cloud_name: str,
    api_key: str,
    api_secret: str,
    context_tag: str = "",
) -> Dict:
    timestamp = str(int(time.time()))
    params = {
        "folder": folder,
        "overwrite": "true",
        "public_id": public_id,
        "tags": ",".join(tags),
        "timestamp": timestamp,
    }
    if context_tag:
        params["context"] = f"caption={context_tag}|source=gyavu_curriculum"
    signature = sign_cloudinary_params(params, api_secret)
    url = f"https://api.cloudinary.com/v1_1/{cloud_name}/image/upload"
    payload = {
        **params,
        "api_key": api_key,
        "signature": signature,
    }
    with open(file_path, "rb") as fh:
        resp = requests.post(url, data=payload, files={"file": fh}, timeout=45)
    resp.raise_for_status()
    return resp.json()


def generate_all_diagrams(out_dir: Path) -> List[Tuple[str, str, str, Path]]:
    out_dir.mkdir(parents=True, exist_ok=True)
    generated: List[Tuple[str, str, str, Path]] = []
    for key, subject, title, fn in DIAGRAM_SPECS:
        png_path = out_dir / f"{key}.png"
        fn(png_path)
        generated.append((key, subject, title, png_path))
    return generated


if __name__ == "__main__":
    base = Path(__file__).resolve().parent / "_generated_diagrams"
    items = generate_all_diagrams(base)
    print(f"Generated {len(items)} scientific diagrams in {base}")

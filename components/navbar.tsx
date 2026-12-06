"use client";

import {
  Navbar as NextUINavbar,
  NavbarContent,
  NavbarMenu,
  NavbarMenuToggle,
  NavbarBrand,
  NavbarItem,
  NavbarMenuItem,
} from "@heroui/navbar";
import { Link } from "@heroui/link";
import { useState } from "react";

import { ThemeSwitch } from "@/components/theme-switch";
import { LanguageSwitcher } from "@/components/language-switcher";
import { GitlabIcon, LinkedinIcon } from "@/components/icons";
import { personalData } from "@/config/personal-data";
import { useTranslation } from "@/hooks/useTranslation";

export const Navbar = () => {
  const { t } = useTranslation("navbar");
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <NextUINavbar
      className="bg-secondary-100/80 dark:bg-secondary-900/80 shadow-md z-50"
      isMenuOpen={isMenuOpen}
      maxWidth="xl"
      position="sticky"
      onMenuOpenChange={setIsMenuOpen}
    >
      <NavbarContent className="sm:hidden" justify="start">
        <NavbarMenuToggle />
      </NavbarContent>

      <NavbarContent className="sm:hidden pr-3" justify="center">
        <NavbarBrand>
          <p className="font-bold text-transparent bg-clip-text bg-gradient-to-b from-primary to-secondary">
            Juan Daniel
          </p>
        </NavbarBrand>
      </NavbarContent>

      <NavbarContent className="hidden sm:flex gap-4" justify="center">
        <NavbarBrand>
          <p className="font-bold text-transparent bg-clip-text bg-gradient-to-b from-primary to-secondary">
            Juan Daniel
          </p>
        </NavbarBrand>
        <NavbarItem className="hidden lg:flex">
          <Link className="text-foreground" href="/" size="lg">
            {t("home")}
          </Link>
        </NavbarItem>
        <NavbarItem className="hidden lg:flex">
          <Link className="text-foreground" href="#about" size="lg">
            {t("about")}
          </Link>
        </NavbarItem>
        <NavbarItem className="hidden lg:flex">
          <Link className="text-foreground" href="#experience" size="lg">
            {t("experience")}
          </Link>
        </NavbarItem>
        <NavbarItem className="hidden lg:flex">
          <Link className="text-foreground" href="#projects" size="lg">
            {t("projects")}
          </Link>
        </NavbarItem>
        <NavbarItem className="hidden lg:flex">
          <Link className="text-foreground" href="#sigapp-evolution" size="lg">
            {t("sigapp")}
          </Link>
        </NavbarItem>
        <NavbarItem className="hidden lg:flex">
          <Link className="text-foreground" href="#stack" size="lg">
            {t("stack")}
          </Link>
        </NavbarItem>
        <NavbarItem className="hidden lg:flex">
          <Link className="text-foreground" href="#hobbies" size="lg">
            {t("hobbies")}
          </Link>
        </NavbarItem>
        <NavbarItem className="hidden lg:flex">
          <Link className="text-foreground" href="#contact" size="lg">
            {t("contact")}
          </Link>
        </NavbarItem>
      </NavbarContent>

      <NavbarContent className="hidden sm:flex" justify="end">
        <NavbarItem className="hidden sm:flex gap-2">
          <Link isExternal href={personalData.contact.gitlab}>
            <GitlabIcon className="text-default-500" />
          </Link>
          <Link isExternal href={personalData.contact.linkedin}>
            <LinkedinIcon className="text-default-500" />
          </Link>
          <ThemeSwitch />
          <LanguageSwitcher />
        </NavbarItem>
      </NavbarContent>

      <NavbarMenu>
        <NavbarMenuItem>
          <Link
            className="w-full"
            color="foreground"
            href="/"
            size="lg"
            title={t("home")}
            onPress={() => {
              setIsMenuOpen(false);
            }}
          >
            {t("home")}
          </Link>
        </NavbarMenuItem>
        <NavbarMenuItem>
          <Link
            className="w-full"
            color="foreground"
            href="#about"
            size="lg"
            title={t("about")}
            onPress={() => {
              setIsMenuOpen(false);
            }}
          >
            {t("about")}
          </Link>
        </NavbarMenuItem>
        <NavbarMenuItem>
          <Link
            className="w-full"
            color="foreground"
            href="#experience"
            size="lg"
            title={t("experience")}
            onPress={() => {
              setIsMenuOpen(false);
            }}
          >
            {t("experience")}
          </Link>
        </NavbarMenuItem>
        <NavbarMenuItem>
          <Link
            className="w-full"
            color="foreground"
            href="#projects"
            size="lg"
            title={t("projects")}
            onPress={() => {
              setIsMenuOpen(false);
            }}
          >
            {t("projects")}
          </Link>
        </NavbarMenuItem>
        <NavbarMenuItem>
          <Link
            className="w-full"
            color="foreground"
            href="#sigapp-evolution"
            size="lg"
            title={t("sigapp")}
            onPress={() => {
              setIsMenuOpen(false);
            }}
          >
            {t("sigapp")}
          </Link>
        </NavbarMenuItem>
        <NavbarMenuItem>
          <Link
            className="w-full"
            color="foreground"
            href="#stack"
            size="lg"
            title={t("stack")}
            onPress={() => {
              setIsMenuOpen(false);
            }}
          >
            {t("stack")}
          </Link>
        </NavbarMenuItem>
        <NavbarMenuItem>
          <Link
            className="w-full"
            color="foreground"
            href="#hobbies"
            size="lg"
            title={t("hobbies")}
            onPress={() => {
              setIsMenuOpen(false);
            }}
          >
            {t("hobbies")}
          </Link>
        </NavbarMenuItem>
        <NavbarMenuItem>
          <Link
            className="w-full"
            color="foreground"
            href="#contact"
            size="lg"
            title={t("contact")}
            onPress={() => {
              setIsMenuOpen(false);
            }}
          >
            {t("contact")}
          </Link>
        </NavbarMenuItem>
      </NavbarMenu>
    </NextUINavbar>
  );
};

import React from 'react'
import Head from 'next/head'
import Link from 'next/link'
import { Button } from "@/components/ui/button"
import { T } from "@/i18n";

export default function NotFound() {
  return (
    <>
      <Head>
        <title>404 - Page Not Found</title>
        <meta name="description" content="Page not found" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      
      <main className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold text-foreground">404</h1>
          <p className="text-lg text-muted-foreground"><T>Sorry, we couldn't find the page you requested. This page may have been moved, deleted, or never existed.</T></p>
          <Button asChild className="bg-primary text-primary-foreground hover:bg-accent font-semibold">
            <Link href="/">
              <T>Return to home page</T>
            </Link>
          </Button>
        </div>
      </main>
    </>
  )
}

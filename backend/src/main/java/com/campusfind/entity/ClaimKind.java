package com.campusfind.entity;

/**
 * OWNERSHIP: the submitter says "this is my item" — only valid on FOUND items.
 * FOUND_RESPONSE: the submitter says "I found/saw this lost item" — only valid on LOST items,
 * with details of where it was found and a proposed meetup to return it.
 */
public enum ClaimKind {
    OWNERSHIP,
    FOUND_RESPONSE
}

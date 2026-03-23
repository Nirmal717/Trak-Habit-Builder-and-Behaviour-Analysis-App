from flask import Blueprint, jsonify
import random

quotes_bp = Blueprint('quotes', __name__)

ATOMIC_QUOTES = [
    "You do not rise to the level of your goals. You fall to the level of your systems.",
    "Habits are the compound interest of self-improvement.",
    "Every action you take is a vote for the type of person you wish to become.",
    "Success is the product of daily habits—not once-in-a-lifetime transformations.",
    "The most effective way to change your habits is to focus not on what you want to achieve, but on who you wish to become.",
    "Goals are good for setting a direction, but systems are best for making progress.",
    "Problem #1: Winners and losers have the same goals.",
    "When you start a new habit, it should take less than two minutes to do.",
    "Standardize before you optimize. You can't improve a habit that doesn't exist.",
    "The 1 Percent Rule: If you can get 1 percent better each day for one year, you'll end up thirty-seven times better by the time you're done."
]

@quotes_bp.route('/daily', methods=['GET'])
def get_daily_quote():
    # In a real app, this could be seeded by date to be consistent for everyone
    quote = random.choice(ATOMIC_QUOTES)
    return jsonify({"quote": quote, "author": "James Clear, Atomic Habits"}), 200

#!/bin/bash

# get project-name from variable passed as argument
project_name=$1

# get script-name from variable passed as argument
script_name=$2

# Get any additional arguments
shift 2
additional_args="$@"

# run the script using the unified CLI
pnpm run cli $project_name $script_name $additional_args